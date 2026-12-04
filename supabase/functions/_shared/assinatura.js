// Núcleo das assinaturas do Lex Unum com o Mercado Pago.
// Módulo ES sem dependências: usado pelas Edge Functions (Deno) e pelos testes (Node).
// As funções recebem as dependências (API do Mercado Pago, banco, relógio) por parâmetro.

/* Catálogo de preços — a fonte da verdade é o servidor; o front-end só mostra. PREÇOS A CONFIRMAR. */
export const PRECOS = {
  estudante_mensal: { plano: "estudante", valor: 19.9, meses: 1, tipo: "recorrente", titulo: "Lex Unum — Plano Estudante (mensal)" },
  estudante_anual: { plano: "estudante", valor: 149, meses: 12, tipo: "avulsa", titulo: "Lex Unum — Plano Estudante (12 meses)" },
  oab_mensal: { plano: "oab", valor: 39.9, meses: 1, tipo: "recorrente", titulo: "Lex Unum — Plano OAB (mensal)", teste_dias: 7 },
  oab_semestral: { plano: "oab", valor: 119, meses: 6, tipo: "avulsa", titulo: "Lex Unum — Plano OAB (6 meses)" },
};

export const DIAS_ARREPENDIMENTO = 7; // CDC, art. 49
const TOLERANCIA_RENOVACAO_DIAS = 3; // tempo para a cobrança recorrente ser processada sem cortar o acesso
const DIA = 86400000;

/* ---------- Referência externa: liga o pagamento ao usuário e ao preço ---------- */
export function montarReferencia(userId, precoId) { return `${userId}:${precoId}`; }
export function lerReferencia(ref) {
  const [userId, precoId] = String(ref || "").split(":");
  if (!userId || !PRECOS[precoId]) return null;
  return { userId, precoId, ...PRECOS[precoId] };
}

/* ---------- Assinatura do webhook (x-signature) ----------
   Manifesto oficial: "id:{data.id};request-id:{x-request-id};ts:{ts};" com HMAC-SHA256 da chave secreta. */
export async function hmacHex(segredo, texto) {
  const enc = new TextEncoder();
  const chave = await crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", chave, enc.encode(texto));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function iguaisTempoConstante(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export async function validarAssinaturaMP({ xSignature, xRequestId, dataId, segredo, agora = Date.now(), toleranciaSeg = 600 }) {
  if (!segredo || !xSignature || !dataId) return false;
  const partes = Object.fromEntries(String(xSignature).split(",").map((p) => p.trim().split("=").map((s) => s.trim())));
  const ts = partes.ts, v1 = partes.v1;
  if (!ts || !v1) return false;
  const tsMs = ts.length > 10 ? Number(ts) : Number(ts) * 1000;
  if (!Number.isFinite(tsMs) || Math.abs(agora - tsMs) > toleranciaSeg * 1000) return false;
  const id = /^[a-z0-9]+$/i.test(String(dataId)) ? String(dataId).toLowerCase() : String(dataId);
  let manifesto = `id:${id};`;
  if (xRequestId) manifesto += `request-id:${xRequestId};`;
  manifesto += `ts:${ts};`;
  return iguaisTempoConstante(await hmacHex(segredo, manifesto), String(v1).toLowerCase());
}

/* ---------- Estado da assinatura a partir dos objetos do Mercado Pago ---------- */
function iso(ms) { return new Date(ms).toISOString(); }
function maisMeses(dataMs, meses) { const d = new Date(dataMs); d.setMonth(d.getMonth() + meses); return d.getTime(); }

/* Assinatura recorrente (preapproval). O período vai até a próxima cobrança, com tolerância. */
export function estadoDePreapproval(pre, atual, agora = Date.now()) {
  const ref = lerReferencia(pre.external_reference);
  if (!ref) throw new Error("external_reference inválida: " + pre.external_reference);
  const proxima = pre.next_payment_date ? Date.parse(pre.next_payment_date) : null;
  const fimComTolerancia = proxima ? iso(proxima + TOLERANCIA_RENOVACAO_DIAS * DIA) : null;
  const emTeste = !!(pre.auto_recurring && pre.auto_recurring.free_trial) && !(atual && atual.primeiro_pagamento_em);
  const base = { user_id: ref.userId, plano: ref.plano, preco_id: ref.precoId, tipo: "recorrente", gateway: "mercadopago", gateway_id: String(pre.id) };
  switch (pre.status) {
    case "authorized":
      return { ...base, status: emTeste ? "teste" : "ativa", periodo_fim: fimComTolerancia, teste_usado: !!(emTeste || (atual && atual.teste_usado)), cancelada_em: null };
    case "paused":
      return { ...base, status: "pausada", periodo_fim: atual && atual.periodo_fim ? atual.periodo_fim : iso(agora) };
    case "cancelled": {
      // Mantém o acesso até o fim do período já pago (ou do teste); a expiração por arrependimento é tratada no cancelamento.
      const fim = atual && atual.periodo_fim ? atual.periodo_fim : (proxima ? iso(proxima) : iso(agora));
      const jaExpirada = atual && atual.status === "expirada";
      return { ...base, status: jaExpirada ? "expirada" : "cancelada", periodo_fim: jaExpirada ? atual.periodo_fim : fim, cancelada_em: (atual && atual.cancelada_em) || iso(agora) };
    }
    default:
      return { ...base, status: atual && ["ativa", "teste"].includes(atual.status) ? atual.status : "pendente", periodo_fim: atual ? atual.periodo_fim || null : null };
  }
}

/* Pagamento único (Checkout Pro: Pix ou cartão) do plano semestral/anual. */
export function estadoDePagamentoAvulso(pag, atual, agora = Date.now()) {
  const ref = lerReferencia(pag.external_reference);
  if (!ref) throw new Error("external_reference inválida: " + pag.external_reference);
  const base = { user_id: ref.userId, plano: ref.plano, preco_id: ref.precoId, tipo: "avulsa", gateway: "mercadopago", gateway_id: "pay:" + pag.id };
  if (pag.status === "approved") {
    const aprovado = Date.parse(pag.date_approved || pag.date_created || iso(agora));
    const ativoAte = atual && ["ativa", "teste", "cancelada"].includes(atual.status) && atual.periodo_fim ? Date.parse(atual.periodo_fim) : 0;
    const inicio = Math.max(aprovado, ativoAte); // renovação antecipada soma ao período restante
    return { ...base, status: "ativa", periodo_fim: iso(maisMeses(inicio, ref.meses)), ultimo_pagamento_id: String(pag.id),
      primeiro_pagamento_em: iso(aprovado), cancelada_em: null };
  }
  if (["refunded", "charged_back", "cancelled"].includes(pag.status) && atual && atual.ultimo_pagamento_id === String(pag.id)) {
    return { ...base, status: "expirada", periodo_fim: iso(agora) };
  }
  return null; // pendente/recusado: não muda o acesso
}

/* ---------- Processamento do webhook (idempotente) ----------
   deps.mp.get(caminho) -> objeto da API; deps.db.buscar(userId) -> linha|null; deps.db.salvar(linha);
   deps.db.registrarEvento(chave) -> true se é a primeira vez (false = já processado). */
export async function processarNotificacao({ tipo, dataId }, deps) {
  const agora = deps.agora ? deps.agora() : Date.now();
  const t = String(tipo || "");
  if (t === "subscription_preapproval" || t === "preapproval") {
    const pre = await deps.mp.get(`/preapproval/${dataId}`);
    const ref = lerReferencia(pre.external_reference);
    if (!ref) return { ignorado: "referência desconhecida" };
    const atual = await deps.db.buscar(ref.userId);
    if (atual && atual.gateway_id && atual.gateway_id !== String(pre.id) && ["ativa", "teste"].includes(atual.status) && pre.status !== "authorized") {
      return { ignorado: "notificação de assinatura antiga" };
    }
    const novo = estadoDePreapproval(pre, atual, agora);
    await deps.db.salvar({ ...atual, ...novo });
    return { salvo: novo.status };
  }
  if (t === "subscription_authorized_payment" || t === "authorized_payment") {
    const ap = await deps.mp.get(`/authorized_payments/${dataId}`);
    const pagamento = ap.payment || {};
    if (pagamento.status !== "approved") return { ignorado: "cobrança não aprovada (" + (pagamento.status || ap.status) + ")" };
    if (!(await deps.db.registrarEvento(`ap:${ap.id}:approved`))) return { duplicado: true };
    const pre = await deps.mp.get(`/preapproval/${ap.preapproval_id}`);
    const ref = lerReferencia(pre.external_reference);
    if (!ref) return { ignorado: "referência desconhecida" };
    const atual = await deps.db.buscar(ref.userId);
    const comPagamento = { ...(atual || {}), primeiro_pagamento_em: (atual && atual.primeiro_pagamento_em) || new Date(agora).toISOString() };
    const novo = estadoDePreapproval(pre, comPagamento, agora);
    await deps.db.salvar({ ...comPagamento, ...novo, ultimo_pagamento_id: String(pagamento.id) });
    return { salvo: novo.status };
  }
  if (t === "payment") {
    const pag = await deps.mp.get(`/v1/payments/${dataId}`);
    const ref = lerReferencia(pag.external_reference);
    if (!ref) return { ignorado: "referência desconhecida" };
    if (ref.tipo !== "avulsa") return { ignorado: "pagamento de assinatura recorrente (tratado via authorized_payment)" };
    if (!(await deps.db.registrarEvento(`pay:${pag.id}:${pag.status}`))) return { duplicado: true };
    const atual = await deps.db.buscar(ref.userId);
    const novo = estadoDePagamentoAvulso(pag, atual, agora);
    if (!novo) return { ignorado: "pagamento " + pag.status };
    await deps.db.salvar({ ...(atual || {}), ...novo, teste_usado: !!(atual && atual.teste_usado) });
    return { salvo: novo.status };
  }
  return { ignorado: "tipo " + t };
}

/* ---------- Criar o checkout ---------- */
export function corpoCheckout({ userId, email, precoId, teste, siteUrl, webhookUrl }) {
  const p = PRECOS[precoId];
  if (!p) throw new Error("preço desconhecido");
  const ref = montarReferencia(userId, precoId);
  const retorno = `${siteUrl.replace(/\/$/, "")}/?assinatura=retorno`;
  if (p.tipo === "recorrente") {
    const auto = { frequency: p.meses, frequency_type: "months", transaction_amount: p.valor, currency_id: "BRL" };
    if (teste && p.teste_dias) auto.free_trial = { frequency: p.teste_dias, frequency_type: "days" };
    return { caminho: "/preapproval", corpo: { reason: p.titulo, external_reference: ref, payer_email: email, auto_recurring: auto, back_url: retorno, status: "pending" } };
  }
  return {
    caminho: "/checkout/preferences",
    corpo: {
      items: [{ id: precoId, title: p.titulo, quantity: 1, unit_price: p.valor, currency_id: "BRL" }],
      payer: { email }, external_reference: ref, notification_url: webhookUrl,
      back_urls: { success: retorno, pending: retorno, failure: retorno }, auto_return: "approved",
      statement_descriptor: "LEX UNUM",
    },
  };
}
export function podeUsarTeste(atual) { return !(atual && atual.teste_usado); }
export function assinaturaAtiva(atual, agora = Date.now()) {
  return !!(atual && ["ativa", "teste", "cancelada"].includes(atual.status) && atual.periodo_fim && Date.parse(atual.periodo_fim) > agora);
}

/* ---------- Cancelamento ----------
   Até 7 dias do primeiro pagamento: arrependimento (CDC, art. 49) — estorna e encerra o acesso na hora.
   Depois disso: interrompe a renovação e mantém o acesso até o fim do período pago. */
export async function cancelar(atual, deps) {
  const agora = deps.agora ? deps.agora() : Date.now();
  if (!atual || !["ativa", "teste", "pendente", "pausada"].includes(atual.status)) return { erro: "Não há assinatura ativa para cancelar." };
  const pago = atual.primeiro_pagamento_em ? Date.parse(atual.primeiro_pagamento_em) : null;
  const arrependimento = !!(pago && agora - pago <= DIAS_ARREPENDIMENTO * DIA && atual.ultimo_pagamento_id);
  if (atual.tipo === "recorrente" && atual.gateway_id) {
    await deps.mp.put(`/preapproval/${atual.gateway_id}`, { status: "cancelled" });
  }
  if (arrependimento) {
    await deps.mp.post(`/v1/payments/${atual.ultimo_pagamento_id}/refunds`, {}, { "X-Idempotency-Key": `reembolso-${atual.ultimo_pagamento_id}` });
    const linha = { ...atual, status: "expirada", periodo_fim: new Date(agora).toISOString(), cancelada_em: new Date(agora).toISOString() };
    await deps.db.salvar(linha);
    return { linha, reembolso: true };
  }
  const linha = { ...atual, status: "cancelada", cancelada_em: new Date(agora).toISOString(), periodo_fim: atual.periodo_fim || new Date(agora).toISOString() };
  await deps.db.salvar(linha);
  return { linha, reembolso: false };
}
