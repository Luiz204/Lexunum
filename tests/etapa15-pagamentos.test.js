// 1.5 — Núcleo das assinaturas (Mercado Pago): assinatura do webhook, idempotência, períodos e cancelamento.
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { pathToFileURL } = require("url");
const nucleo = () => import(pathToFileURL(path.join(__dirname, "..", "supabase", "functions", "_shared", "assinatura.js")).href);

const DIA = 86400000;
const AGORA = Date.parse("2026-12-10T12:00:00Z");
const U = "11111111-1111-1111-1111-111111111111";

function fakeDeps(objetos, linhaInicial) {
  const eventos = new Set();
  const db = { linha: linhaInicial || null, salvos: 0 };
  return {
    db: {
      buscar: async () => db.linha,
      salvar: async (l) => { db.linha = { ...l }; db.salvos++; },
      registrarEvento: async (k) => (eventos.has(k) ? false : (eventos.add(k), true)),
    },
    mp: {
      get: async (c) => { if (!objetos[c]) throw new Error("404 " + c); return objetos[c]; },
      put: async (c, b) => { (objetos.__puts = objetos.__puts || []).push([c, b]); return {}; },
      post: async (c, b, h) => { (objetos.__posts = objetos.__posts || []).push([c, b, h]); return {}; },
    },
    agora: () => AGORA,
    estado: db,
  };
}

test("valida o x-signature do Mercado Pago (HMAC-SHA256 do manifesto)", async () => {
  const { validarAssinaturaMP, hmacHex } = await nucleo();
  const segredo = "segredo-de-teste";
  const ts = String(Math.floor(AGORA / 1000));
  const v1 = await hmacHex(segredo, `id:123456;request-id:req-1;ts:${ts};`);
  const ok = (o) => validarAssinaturaMP({ xSignature: `ts=${ts},v1=${v1}`, xRequestId: "req-1", dataId: "123456", segredo, agora: AGORA, ...o });
  assert.strictEqual(await ok({}), true);
  assert.strictEqual(await ok({ dataId: "999" }), false, "id trocado");
  assert.strictEqual(await ok({ segredo: "outro" }), false, "segredo errado");
  assert.strictEqual(await ok({ xRequestId: "req-2" }), false, "request-id trocado");
  assert.strictEqual(await ok({ agora: AGORA + 3600 * 1000 }), false, "notificação velha (replay)");
  assert.strictEqual(await validarAssinaturaMP({ xSignature: null, dataId: "1", segredo }), false);
  assert.strictEqual(await validarAssinaturaMP({ xSignature: `ts=${ts},v1=${v1}`, xRequestId: "req-1", dataId: "123456", segredo: "" }), false, "sem segredo configurado recusa");
});

test("assinatura mensal autorizada libera o plano até a próxima cobrança (+ tolerância)", async () => {
  const { processarNotificacao } = await nucleo();
  const prox = new Date(AGORA + 30 * DIA).toISOString();
  const deps = fakeDeps({ "/preapproval/pre1": { id: "pre1", status: "authorized", external_reference: `${U}:estudante_mensal`, next_payment_date: prox, auto_recurring: {} } });
  const r = await processarNotificacao({ tipo: "subscription_preapproval", dataId: "pre1" }, deps);
  assert.strictEqual(r.salvo, "ativa");
  const l = deps.estado.linha;
  assert.strictEqual(l.plano, "estudante");
  assert.strictEqual(l.user_id, U);
  assert.ok(Date.parse(l.periodo_fim) > Date.parse(prox));
});

test("teste grátis de 7 dias do OAB fica como 'teste' e marca teste_usado", async () => {
  const { processarNotificacao } = await nucleo();
  const deps = fakeDeps({ "/preapproval/pre2": { id: "pre2", status: "authorized", external_reference: `${U}:oab_mensal`, next_payment_date: new Date(AGORA + 7 * DIA).toISOString(), auto_recurring: { free_trial: { frequency: 7, frequency_type: "days" } } } });
  await processarNotificacao({ tipo: "subscription_preapproval", dataId: "pre2" }, deps);
  assert.strictEqual(deps.estado.linha.status, "teste");
  assert.strictEqual(deps.estado.linha.teste_usado, true);
});

test("cobrança recorrente aprovada é idempotente e registra o primeiro pagamento", async () => {
  const { processarNotificacao } = await nucleo();
  const objs = {
    "/authorized_payments/ap1": { id: "ap1", preapproval_id: "pre1", status: "processed", payment: { id: 777, status: "approved" } },
    "/preapproval/pre1": { id: "pre1", status: "authorized", external_reference: `${U}:oab_mensal`, next_payment_date: new Date(AGORA + 30 * DIA).toISOString(), auto_recurring: {} },
  };
  const deps = fakeDeps(objs);
  const r1 = await processarNotificacao({ tipo: "subscription_authorized_payment", dataId: "ap1" }, deps);
  const r2 = await processarNotificacao({ tipo: "subscription_authorized_payment", dataId: "ap1" }, deps);
  assert.strictEqual(r1.salvo, "ativa");
  assert.strictEqual(r2.duplicado, true);
  assert.strictEqual(deps.estado.salvos, 1);
  assert.strictEqual(deps.estado.linha.ultimo_pagamento_id, "777");
  assert.ok(deps.estado.linha.primeiro_pagamento_em);
});

test("pagamento avulso (Pix) do semestral soma 6 meses e não duplica no reenvio", async () => {
  const { processarNotificacao } = await nucleo();
  const objs = { "/v1/payments/55": { id: 55, status: "approved", external_reference: `${U}:oab_semestral`, date_approved: new Date(AGORA).toISOString() } };
  const deps = fakeDeps(objs);
  await processarNotificacao({ tipo: "payment", dataId: "55" }, deps);
  await processarNotificacao({ tipo: "payment", dataId: "55" }, deps);
  const fim = new Date(deps.estado.linha.periodo_fim);
  assert.strictEqual(deps.estado.salvos, 1);
  assert.strictEqual(fim.toISOString().slice(0, 10), "2027-06-10");
  assert.strictEqual(deps.estado.linha.status, "ativa");
});

test("estorno do pagamento avulso encerra o acesso", async () => {
  const { processarNotificacao } = await nucleo();
  const objs = { "/v1/payments/55": { id: 55, status: "refunded", external_reference: `${U}:oab_semestral` } };
  const deps = fakeDeps(objs, { user_id: U, plano: "oab", status: "ativa", periodo_fim: "2027-06-10T00:00:00Z", ultimo_pagamento_id: "55", tipo: "avulsa" });
  await processarNotificacao({ tipo: "payment", dataId: "55" }, deps);
  assert.strictEqual(deps.estado.linha.status, "expirada");
});

test("cancelar depois de 7 dias mantém o acesso até o fim do período", async () => {
  const { cancelar, processarNotificacao } = await nucleo();
  const fim = new Date(AGORA + 20 * DIA).toISOString();
  const linha = { user_id: U, plano: "oab", status: "ativa", tipo: "recorrente", gateway_id: "pre1", periodo_fim: fim, primeiro_pagamento_em: new Date(AGORA - 40 * DIA).toISOString(), ultimo_pagamento_id: "9" };
  const objs = { "/preapproval/pre1": { id: "pre1", status: "cancelled", external_reference: `${U}:oab_mensal`, next_payment_date: null, auto_recurring: {} } };
  const deps = fakeDeps(objs, linha);
  const r = await cancelar(linha, deps);
  assert.strictEqual(r.reembolso, false);
  assert.deepStrictEqual(objs.__puts[0], ["/preapproval/pre1", { status: "cancelled" }]);
  assert.strictEqual(deps.estado.linha.status, "cancelada");
  assert.strictEqual(deps.estado.linha.periodo_fim, fim);
  // a notificação de cancelamento que chega depois não encurta o período
  await processarNotificacao({ tipo: "subscription_preapproval", dataId: "pre1" }, deps);
  assert.strictEqual(deps.estado.linha.status, "cancelada");
  assert.strictEqual(deps.estado.linha.periodo_fim, fim);
});

test("cancelar em até 7 dias do pagamento é arrependimento: estorna e encerra na hora (CDC, art. 49)", async () => {
  const { cancelar } = await nucleo();
  const linha = { user_id: U, plano: "oab", status: "ativa", tipo: "recorrente", gateway_id: "pre1", periodo_fim: new Date(AGORA + 25 * DIA).toISOString(), primeiro_pagamento_em: new Date(AGORA - 3 * DIA).toISOString(), ultimo_pagamento_id: "9" };
  const objs = {};
  const deps = fakeDeps(objs, linha);
  const r = await cancelar(linha, deps);
  assert.strictEqual(r.reembolso, true);
  assert.strictEqual(objs.__posts[0][0], "/v1/payments/9/refunds");
  assert.ok(objs.__posts[0][2]["X-Idempotency-Key"]);
  assert.strictEqual(deps.estado.linha.status, "expirada");
  assert.ok(Date.parse(deps.estado.linha.periodo_fim) <= AGORA);
});

test("checkout: mensal vira preapproval com teste; semestral vira Checkout Pro (Pix)", async () => {
  const { corpoCheckout } = await nucleo();
  const a = corpoCheckout({ userId: U, email: "a@b.com", precoId: "oab_mensal", teste: true, siteUrl: "https://lexunum.vercel.app", webhookUrl: "https://x/functions/v1/mp-webhook" });
  assert.strictEqual(a.caminho, "/preapproval");
  assert.deepStrictEqual(a.corpo.auto_recurring.free_trial, { frequency: 7, frequency_type: "days" });
  assert.strictEqual(a.corpo.back_url, "https://lexunum.vercel.app/?assinatura=retorno");
  const b = corpoCheckout({ userId: U, email: "a@b.com", precoId: "oab_semestral", siteUrl: "https://lexunum.vercel.app", webhookUrl: "https://x/functions/v1/mp-webhook" });
  assert.strictEqual(b.caminho, "/checkout/preferences");
  assert.strictEqual(b.corpo.items[0].unit_price, 119);
  assert.strictEqual(b.corpo.notification_url, "https://x/functions/v1/mp-webhook");
  assert.throws(() => corpoCheckout({ userId: U, email: "a", precoId: "inventado", siteUrl: "x" }));
});

test("preços do site batem com o catálogo do servidor", async () => {
  const { PRECOS } = await nucleo();
  const { carregarApp } = require("./helpers");
  const app = carregarApp();
  const site = JSON.parse(app.w.eval("JSON.stringify(PLANOS.flatMap(p=>p.precos.map(x=>({id:x.id, valor:x.valor, meses:x.meses, plano:p.id}))))"));
  for (const p of site) {
    assert.ok(PRECOS[p.id], "preço " + p.id + " existe no servidor");
    assert.strictEqual(PRECOS[p.id].valor, p.valor);
    assert.strictEqual(PRECOS[p.id].meses, p.meses);
    assert.strictEqual(PRECOS[p.id].plano, p.plano);
  }
  assert.strictEqual(site.length, Object.keys(PRECOS).length);
});
