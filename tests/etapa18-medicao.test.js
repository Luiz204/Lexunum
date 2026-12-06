// 1.8 — Medição com PostHog, só depois do aceite de cookies.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar, ir } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
const comChave = { antes: (w) => { w.LEXUNUM_ANALISE = { chave: "phc_teste", host: "https://us.i.posthog.com" }; } };
function posthogFalso(app) {
  const eventos = [], ids = [];
  app.w.posthog = { init() {}, capture: (e, p) => eventos.push([e, p]), identify: (id) => ids.push(id), reset() {}, opt_out_capturing() {} };
  const s = [...app.doc.querySelectorAll("script[src*='posthog']")].pop();
  s.onload();
  return { eventos, ids };
}

test("sem chave configurada: sem aviso de cookies e sem script de análise", async () => {
  const app = carregarApp();
  await estabilizar();
  assert.strictEqual($(app, "avisoCookies").hidden, true);
  assert.strictEqual(app.doc.querySelectorAll("script[src*='posthog']").length, 0);
});

test("com chave: aviso aparece; recusar não carrega nada e não registra eventos", async () => {
  const app = carregarApp(comChave);
  await estabilizar();
  assert.strictEqual($(app, "avisoCookies").hidden, false);
  assert.match($(app, "avisoCookies").textContent, /Política de privacidade/);
  clicar(app.w, $(app, "cookiesRecusar"));
  assert.strictEqual($(app, "avisoCookies").hidden, true);
  assert.strictEqual(app.w.localStorage.getItem("lexunum.cookies"), "recusado");
  ir(app, "planos");
  assert.strictEqual(app.doc.querySelectorAll("script[src*='posthog']").length, 0);
  assert.strictEqual(app.w.eval("analise.fila.length"), 0);
  clicar(app.w, $(app, "abrirCookies"));
  assert.strictEqual($(app, "avisoCookies").hidden, false, "link Cookies reabre a escolha");
});

test("aceitar carrega o PostHog e envia os eventos da fila", async () => {
  const app = carregarApp(comChave);
  await estabilizar();
  ir(app, "planos"); // antes do aceite: vai para a fila
  clicar(app.w, $(app, "cookiesAceitar"));
  const s = app.doc.querySelector("script[src*='posthog']");
  assert.strictEqual(s.src, "https://us-assets.i.posthog.com/static/array.js");
  const ph = posthogFalso(app);
  assert.ok(ph.eventos.some(([e]) => e === "planos_visto"));
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simDemo"));
  await estabilizar(10);
  app.w.eval("finalizarProva(false)");
  const nomes = ph.eventos.map(([e]) => e);
  for (const e of ["$pageview", "simulado_iniciado", "simulado_concluido"]) assert.ok(nomes.includes(e), e);
  assert.ok(ph.eventos.every(([, p]) => p.plano), "eventos levam o plano");
});

test("eventos de questões, limite, checkout e login", async () => {
  const app = carregarApp({ ...comChave, localStorage: { "lexunum.cookies": "aceito" }, usuario: { id: "u9", email: "a@b.com", user_metadata: { termos_aceitos_em: "x" } }, rpc: { consumir_cota: async () => ({ data: { permitido: false, usado: 10, limite: 10 }, error: null }) }, funcoes: { "mp-assinar": async () => ({ data: { erro: "x" }, error: null }) } });
  await estabilizar(15);
  const ph = posthogFalso(app);
  assert.deepStrictEqual(ph.ids, ["u9"], "identifica pelo id, não pelo e-mail");
  ir(app, "questoes");
  await estabilizar(15);
  clicar(app.w, app.doc.querySelector("#viewRoot .q-card .q-opt"));
  await estabilizar(5);
  ir(app, "planos");
  clicar(app.w, app.doc.querySelector('[data-assinar="estudante_mensal"]'));
  await estabilizar();
  clicar(app.w, $(app, "checkoutIr"));
  await estabilizar();
  const nomes = ph.eventos.map(([e]) => e);
  for (const e of ["limite_atingido", "planos_visto", "checkout_iniciado"]) assert.ok(nomes.includes(e), e);
});

test("login e cadastro geram eventos", async () => {
  const app = carregarApp({ ...comChave, localStorage: { "lexunum.cookies": "aceito" } });
  await estabilizar();
  const ph = posthogFalso(app);
  $(app, "authEmail").value = "a@b.com"; $(app, "authPassword").value = "segredo12";
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.ok(ph.eventos.some(([e, p]) => e === "login" && p.metodo === "email"));
});
