// Utilitários das funções da Vercel (api/). Segredos só em variáveis de ambiente da Vercel:
// DATABASE_URL (papel lexunum_servidor do Neon), MP_ACCESS_TOKEN, MP_WEBHOOK_SECRET, ANTHROPIC_API_KEY, SITE_URL.
import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";

export const NEON_AUTH_PADRAO = "https://ep-fancy-water-b60a2f2t.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth";

export function env(nome) {
  const v = process.env[nome];
  if (!v) throw new Error(`variável de ambiente ${nome} não configurada`);
  return v;
}
export function siteUrl() { return (process.env.SITE_URL || "https://lexunum.vercel.app").replace(/\/$/, ""); }
export function json(corpo, status = 200) {
  return new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
export async function lerJson(req) { try { return await req.json(); } catch { return {}; } }

/* Usuário dono do token (JWT do Neon Auth, assinado com EdDSA). Tokens anônimos não valem. */
let jwks = null, jwksBase = null;
export async function usuarioDaRequisicao(req, base = process.env.NEON_AUTH_BASE_URL || NEON_AUTH_PADRAO) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  if (!jwks || jwksBase !== base) { jwks = createRemoteJWKSet(new URL(base + "/.well-known/jwks.json")); jwksBase = base; }
  const origem = new URL(base).origin;
  try {
    const { payload } = await jwtVerify(token, jwks, { algorithms: ["EdDSA"], issuer: origem, audience: origem });
    if (!payload.sub || payload.role !== "authenticated") return null;
    return { id: String(payload.sub), email: payload.email ? String(payload.email) : null };
  } catch {
    return null;
  }
}

/* Banco (Neon) com o papel do servidor. sql.query(texto, parametros) devolve as linhas. */
export function banco() { return neon(env("DATABASE_URL")); }

const COLUNAS_ASSINATURA = ["user_id", "plano", "status", "periodo_fim", "gateway", "gateway_id", "preco_id", "tipo", "teste_usado",
  "cancelada_em", "ultimo_pagamento_id", "primeiro_pagamento_em"];
function semDatas(linha) {
  if (!linha) return null;
  const r = {};
  for (const [k, v] of Object.entries(linha)) r[k] = v instanceof Date ? v.toISOString() : v;
  return r;
}

/* Acesso à tabela assinaturas e ao registro de eventos (idempotência). */
export function bancoAssinaturas(sql) {
  return {
    async buscar(userId) {
      const linhas = await sql.query("select * from public.assinaturas where user_id = $1", [userId]);
      return semDatas(linhas[0]);
    },
    async salvar(linha) {
      const cols = COLUNAS_ASSINATURA.filter((c) => linha[c] !== undefined);
      const valores = cols.map((c) => linha[c]);
      const lista = cols.join(", ");
      const params = cols.map((_, i) => "$" + (i + 1)).join(", ");
      const sets = cols.filter((c) => c !== "user_id").map((c) => `${c} = excluded.${c}`).concat("updated_at = now()").join(", ");
      await sql.query(`insert into public.assinaturas (${lista}) values (${params}) on conflict (user_id) do update set ${sets}`, valores);
    },
    async registrarEvento(chave, payload) {
      const linhas = await sql.query("insert into public.eventos_pagamento (id, payload) values ($1, $2) on conflict (id) do nothing returning id",
        [chave, payload == null ? null : JSON.stringify(payload)]);
      return linhas.length > 0; // false: já processado
    },
  };
}

/* Plano e cotas calculados pelas mesmas funções do banco usadas pelo site. */
export async function cotasDe(sql, userId) {
  const [l] = await sql.query("select public.minhas_cotas_de($1) as c", [userId]);
  return l ? l.c : { plano: "gratuito" };
}
export async function consumirCotaDe(sql, userId, recurso, item = null) {
  const [l] = await sql.query("select public.consumir_cota_de($1, $2, $3) as c", [userId, recurso, item]);
  return l ? l.c : { permitido: false };
}

/* API do Mercado Pago com o token de acesso (TEST-... no sandbox). */
export function mercadoPago() {
  const token = env("MP_ACCESS_TOKEN");
  async function chamar(metodo, caminho, corpo, extra = {}) {
    const r = await fetch("https://api.mercadopago.com" + caminho, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...extra },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
    const texto = await r.text();
    if (!r.ok) throw new Error(`Mercado Pago ${metodo} ${caminho}: ${r.status} ${texto.slice(0, 300)}`);
    return texto ? JSON.parse(texto) : {};
  }
  return {
    sandbox: token.startsWith("TEST-"),
    get: (c) => chamar("GET", c),
    post: (c, b, h) => chamar("POST", c, b, h),
    put: (c, b) => chamar("PUT", c, b),
  };
}
