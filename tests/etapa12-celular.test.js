// 1.2 — Menu recolhível e barra inferior no celular.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar } = require("./helpers");

test("botão de menu abre e fecha a barra lateral; navegar fecha o menu", async () => {
  const app = carregarApp();
  await estabilizar();
  const shell = app.doc.getElementById("shell");
  const btn = app.doc.getElementById("menuBtn");
  clicar(app.w, btn);
  assert.ok(shell.classList.contains("menu-aberto"));
  assert.strictEqual(btn.getAttribute("aria-expanded"), "true");
  clicar(app.w, app.doc.querySelector('.nav-item[data-view="jurisprudencia"]'));
  assert.ok(!shell.classList.contains("menu-aberto"));
  assert.strictEqual(app.w.eval("state.view"), "jurisprudencia");
});

test("overlay e Esc fecham o menu", async () => {
  const app = carregarApp();
  const shell = app.doc.getElementById("shell");
  clicar(app.w, app.doc.getElementById("menuBtn"));
  clicar(app.w, app.doc.getElementById("sidebarOverlay"));
  assert.ok(!shell.classList.contains("menu-aberto"));
  clicar(app.w, app.doc.getElementById("menuBtn"));
  app.doc.dispatchEvent(new app.w.KeyboardEvent("keydown", { key: "Escape" }));
  assert.ok(!shell.classList.contains("menu-aberto"));
});

test("barra inferior tem 4 atalhos e marca a tela ativa", async () => {
  const app = carregarApp();
  await estabilizar();
  const botoes = [...app.doc.querySelectorAll("#bottomBar button")];
  assert.deepStrictEqual(botoes.map((b) => b.dataset.view), ["dashboard", "questoes", "simulado", "vademecum"]);
  clicar(app.w, botoes[2]);
  assert.strictEqual(app.w.eval("state.view"), "simulado");
  assert.ok(botoes[2].classList.contains("active"));
  assert.ok(app.doc.querySelector('.nav-item[data-view="simulado"]').classList.contains("active"));
});

test("CSS: abaixo de 880px há menu recolhível, barra inferior e alvos de 44px", () => {
  const app = carregarApp();
  const css = require("fs").readFileSync(require("path").join(__dirname, "..", "estilos.css"), "utf8");
  assert.ok(app.doc.querySelector('link[rel="stylesheet"][href="estilos.css"]'));
  const bloco = css.slice(css.indexOf("@media (max-width: 880px)"));
  assert.match(bloco, /\.sidebar\{position:fixed/);
  assert.match(bloco, /\.bottom-bar\{display:flex; position:fixed/);
  assert.match(bloco, /min-height:44px/);
});
