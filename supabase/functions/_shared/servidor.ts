// Utilitários das Edge Functions de pagamento (Deno). Segredos só em variáveis de ambiente do Supabase.
import { createClient } from "jsr:@supabase/supabase-js@2";

const SITE = Deno.env.get("SITE_URL") ?? "https://lexunum.vercel.app";
export const cors = {
  "Access-Control-Allow-Origin": SITE,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
export function json(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
export function env(nome: string): string {
  const v = Deno.env.get(nome);
  if (!v) throw new Error(`variável de ambiente ${nome} não configurada`);
  return v;
}
export function siteUrl() { return SITE; }

/* Cliente com a chave de serviço: só no servidor, ignora RLS. */
export function admin() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
}
/* Usuário dono do token enviado pelo site. */
export async function usuarioDaRequisicao(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

/* API do Mercado Pago com o token de acesso (TEST-... no sandbox). */
export function mercadoPago() {
  const token = env("MP_ACCESS_TOKEN");
  async function chamar(metodo: string, caminho: string, corpo?: unknown, extra: Record<string, string> = {}) {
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
    get: (c: string) => chamar("GET", c),
    post: (c: string, b: unknown, h?: Record<string, string>) => chamar("POST", c, b, h),
    put: (c: string, b: unknown) => chamar("PUT", c, b),
  };
}

/* Acesso à tabela assinaturas e ao registro de eventos (idempotência). */
export function bancoAssinaturas() {
  const db = admin();
  const COLUNAS = ["user_id", "plano", "status", "periodo_fim", "gateway", "gateway_id", "preco_id", "tipo", "teste_usado",
    "cancelada_em", "ultimo_pagamento_id", "primeiro_pagamento_em"];
  return {
    async buscar(userId: string) {
      const { data, error } = await db.from("assinaturas").select("*").eq("user_id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },
    async salvar(linha: Record<string, unknown>) {
      const limpa: Record<string, unknown> = { updated_at: new Date().toISOString() };
      for (const c of COLUNAS) if (linha[c] !== undefined) limpa[c] = linha[c];
      const { error } = await db.from("assinaturas").upsert(limpa, { onConflict: "user_id" });
      if (error) throw error;
    },
    async registrarEvento(chave: string, payload?: unknown) {
      const { error } = await db.from("eventos_pagamento").insert({ id: chave, payload: payload ?? null });
      if (!error) return true;
      if ((error as { code?: string }).code === "23505") return false; // já processado
      throw error;
    },
  };
}
