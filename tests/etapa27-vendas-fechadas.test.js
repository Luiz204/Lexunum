// Vendas fechadas (VENDAS_ABERTAS = false) enquanto o Mercado Pago não está configurado: nenhum botão de assinar.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar, ir, texto } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
const botoesDeVenda = (raiz) => raiz.querySelectorAll("[data-assinar], [data-lp-assinar]").length;

test("o padrão do site é vendas fechadas", () => {
  const html = require("fs").readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /const VENDAS_ABERTAS = window\.LEXUNUM_VENDAS_ABERTAS \?\? false;/);
});

test("vendas fechadas: página inicial e Planos mostram 'Em breve' e nenhum botão de assinar", async () => {
  const app = carregarApp({ vendasFechadas: true });
  await estabilizar();
  assert.strictEqual(botoesDeVenda($(app, "lpPlanosLista")), 0);
  assert.match($(app, "lpPlanosLista").textContent, /Em breve/);
  assert.doesNotMatch($(app, "lpPlanosLista").textContent, /Gratuito/);
  ir(app, "planos");
  await estabilizar();
  assert.strictEqual(botoesDeVenda($(app, "viewRoot")), 0);
  assert.match(texto(app), /Assinaturas em breve/);
  assert.match(texto(app), /Comparação completa/);
});

test("vendas fechadas: simulado oficial e limite do plano não oferecem teste grátis nem checkout", async () => {
  const app = carregarApp({ vendasFechadas: true });
  await estabilizar();
  ir(app, "simulado");
  await estabilizar();
  assert.strictEqual(botoesDeVenda($(app, "viewRoot")), 0);
  assert.match(texto(app), /Assinaturas em breve/);
  app.w.eval('mostrarLimite("questao")');
  assert.strictEqual($(app, "limiteModal").hidden, false);
  assert.strictEqual($(app, "limiteTeste").hidden, true);
  app.w.eval('iniciarCheckout("oab_mensal", true)');
  await estabilizar();
  assert.strictEqual($(app, "checkoutModal").hidden, true, "checkout não abre");
  assert.ok(!app.supa.chamadas.some((c) => c.funcao === "mp-assinar"));
});
