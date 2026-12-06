// 1.4 — Termos de uso, Política de privacidade e aceite obrigatório no cadastro.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { carregarApp, estabilizar, clicar, RAIZ } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
const ler = (f) => fs.readFileSync(path.join(RAIZ, f), "utf8");

test("páginas legais existem, estão marcadas como rascunho e cobrem os temas exigidos", () => {
  const termos = ler("termos.html"), priv = ler("privacidade.html");
  for (const p of [termos, priv]) {
    assert.match(p, /<html lang="pt-BR">/);
    assert.match(p, /Rascunho, pendente de revisão por advogado/);
  }
  assert.match(termos, /7 dias/);
  assert.match(termos, /Código de Defesa do Consumidor, art\. 49/);
  assert.match(termos, /Cancelamento a qualquer tempo/);
  for (const termo of ["E-mail", "respostas", "Resultados de simulados", "Supabase", "Neon", "Vercel", "Mercado Pago", "PROVEDOR DE IA", "art. 18", "revogar o consentimento"]) {
    assert.ok(priv.includes(termo), "privacidade deveria citar: " + termo);
  }
});

test("links para termos e privacidade no rodapé, na barra lateral e na tela inicial", () => {
  const app = carregarApp();
  for (const sel of [".site-foot", ".foot-legal", ".landing-legal"]) {
    const hrefs = [...app.doc.querySelectorAll(sel + " a")].map((a) => a.getAttribute("href"));
    assert.ok(hrefs.includes("termos.html") && hrefs.includes("privacidade.html"), sel);
  }
});

test("cadastro exige o aceite e envia a data do aceite", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="cadastrar"]'));
  assert.strictEqual($(app, "authTermosWrap").hidden, false);
  const hrefs = [...$(app, "authTermosWrap").querySelectorAll("a")].map((a) => a.getAttribute("href"));
  assert.deepStrictEqual(hrefs, ["termos.html", "privacidade.html"]);
  $(app, "authEmail").value = "novo@exemplo.com";
  $(app, "authPassword").value = $(app, "authPassword2").value = "segredo12";
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.match($(app, "authMsg").textContent, /aceite os Termos/);
  assert.ok(!app.supa.chamadas.some((c) => c.auth === "signUp"));
  $(app, "authTermos").checked = true;
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.ok(app.supa.chamadas.some((x) => x.auth === "signUp"));
  // a conta só existe depois da confirmação do e-mail: o aceite fica pendente e é gravado no primeiro login
  const pend = JSON.parse(app.w.localStorage.getItem("lexunum.aceitePendente"));
  assert.strictEqual(pend.email, "novo@exemplo.com");
  assert.strictEqual(pend.termos_versao, app.w.eval("TERMOS_VERSAO"));
  assert.ok(!isNaN(Date.parse(pend.termos_aceitos_em)));
  $(app, "authCodigo").value = "123456";
  clicar(app.w, $(app, "authAcao"));
  await estabilizar(15);
  const perfil = (app.db.perfis || []).find((x) => x.user_id === "u-novo");
  assert.ok(perfil && perfil.termos_versao === app.w.eval("TERMOS_VERSAO"), "aceite gravado em perfis");
  assert.strictEqual(app.w.localStorage.getItem("lexunum.aceitePendente"), null);
  assert.strictEqual($(app, "aceiteModal").hidden, true);
});

test("Google no modo cadastro também exige o aceite", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="cadastrar"]'));
  clicar(app.w, $(app, "authGoogle"));
  await estabilizar();
  assert.ok(!app.supa.chamadas.some((c) => c.auth === "oauth"));
});

test("conta sem aceite registrado vê o pedido de aceite e grava ao aceitar", async () => {
  const app = carregarApp({ usuario: { id: "g1", email: "ana@gmail.com", user_metadata: {} } });
  await estabilizar(15);
  assert.strictEqual($(app, "aceiteModal").hidden, false);
  clicar(app.w, $(app, "aceiteModalOk"));
  assert.match($(app, "aceiteModalMsg").textContent, /Marque a caixa/);
  $(app, "aceiteModalCheck").checked = true;
  clicar(app.w, $(app, "aceiteModalOk"));
  await estabilizar();
  assert.strictEqual($(app, "aceiteModal").hidden, true);
  const perfil = app.db.perfis.find((p) => p.user_id === "g1");
  assert.ok(perfil && perfil.termos_aceitos_em);
});

test("conta com aceite registrado em perfis não vê o pedido", async () => {
  const app = carregarApp({ usuario: { id: "u1", email: "a@b.com", user_metadata: { termos_aceitos_em: "2026-12-04T10:00:00Z" } } });
  await estabilizar(15);
  assert.strictEqual($(app, "aceiteModal").hidden, true);
});
