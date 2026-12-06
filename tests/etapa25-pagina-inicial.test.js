// 2.5 — Página inicial de vendas: título, simulado grátis, demonstração, planos, FAQ, depoimentos e SEO.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { carregarApp, estabilizar, clicar, RAIZ } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
const landing = (app) => $(app, "landing").textContent;

test("título focado no resultado e botão principal 'Fazer simulado grátis'", () => {
  const app = carregarApp();
  assert.strictEqual(app.doc.querySelector(".landing-hero h1").textContent, "Passe na 1ª fase do próximo Exame de Ordem");
  assert.strictEqual($(app, "landingSimulado").textContent, "Fazer simulado grátis");
  assert.ok($(app, "landingSimulado").classList.contains("go"));
});

test("o botão principal abre direto o simulado de demonstração", async () => {
  const app = carregarApp();
  clicar(app.w, $(app, "landingSimulado"));
  await estabilizar(15);
  assert.ok($(app, "landing").classList.contains("hide"));
  assert.strictEqual(app.w.eval("state.view"), "simulado");
  assert.strictEqual(app.w.eval("so.modo"), "demo");
  assert.strictEqual(app.w.eval("so.questoes.length"), 20);
});

test("demonstração: uma questão respondível com o comentário de cada alternativa", async () => {
  const app = carregarApp();
  await estabilizar(10);
  assert.strictEqual($(app, "lpDemo").hidden, false);
  const opts = app.doc.querySelectorAll("#lpDemoCard [data-lp-opt]");
  assert.strictEqual(opts.length, 4);
  clicar(app.w, opts[0]);
  const expl = [...app.doc.querySelectorAll("#lpDemoCard .q-opt-explain.show")];
  assert.strictEqual(expl.length, 4);
  assert.ok(expl.every((e) => /^(Correta|Errada)/.test(e.textContent)));
  assert.ok(app.doc.querySelector("#lpDemoCard .q-opt.correct"));
  assert.strictEqual(app.doc.querySelector("#lpDemoCard .lp-demo-fim").hidden, false);
});

test("planos com preço, garantia de 7 dias e perguntas frequentes obrigatórias", () => {
  const app = carregarApp();
  const t = landing(app);
  for (const s of ["R$ 19,90/mês", "R$ 149/ano", "R$ 39,90/mês", "R$ 119 por 6 meses", "Experimentar 7 dias grátis", "devolvemos o valor pago", "art. 49"]) assert.ok(t.includes(s), s);
  const faq = [...app.doc.querySelectorAll(".lp-faq summary")].map((s) => s.textContent);
  assert.ok(faq.some((q) => /cancelar/i.test(q)));
  assert.ok(faq.some((q) => /pagamento/i.test(q)));
  assert.ok(faq.some((q) => /FGV/.test(q)));
  assert.match(t, /questões do Lex Unum são autorais/);
});

test("sem números inventados: nada de taxas de aprovação, alunos aprovados ou selos", () => {
  const app = carregarApp();
  const t = landing(app);
  assert.doesNotMatch(t, /aprovad[oa]s? (com|pelo|no)|taxa de aprovação|\d+% (de )?aprova|milhares de alunos|selo|parceir/i);
});

test("depoimentos: área preparada e oculta enquanto não houver depoimentos reais", () => {
  const app = carregarApp();
  assert.strictEqual($(app, "lpDepoimentos").hidden, true);
  app.w.eval('DEPOIMENTOS.push({nome:"Ana S.", texto:"Texto autorizado.", detalhe:"Estudante"}); renderLandingDepoimentos();');
  assert.strictEqual($(app, "lpDepoimentos").hidden, false);
  assert.match($(app, "lpDepoimentosLista").textContent, /Texto autorizado/);
});

test("contagem regressiva configurável: oculta sem data, visível com a data do próximo exame", () => {
  const app = carregarApp();
  assert.strictEqual($(app, "landingContagem").hidden, true);
  const d = new Date(); d.setDate(d.getDate() + 45);
  const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  app.w.eval(`PROXIMA_PROVA.nome = "48º Exame de Ordem — 1ª fase"; PROXIMA_PROVA.data = "${iso}"; renderLandingContagem();`);
  assert.strictEqual($(app, "landingContagem").hidden, false);
  assert.match($(app, "landingContagem").textContent, /45dias para a 48º Exame/);
});

test("SEO: descrição, canonical, Open Graph e imagem de compartilhamento", () => {
  const app = carregarApp();
  const meta = (sel) => app.doc.querySelector(sel) && app.doc.querySelector(sel).getAttribute("content");
  assert.ok(meta('meta[name="description"]').length > 80);
  assert.strictEqual(app.doc.querySelector('link[rel="canonical"]').getAttribute("href"), "https://lexunum.vercel.app/");
  for (const p of ["og:title", "og:description", "og:url", "og:image", "og:type", "og:locale"]) assert.ok(meta(`meta[property="${p}"]`), p);
  assert.strictEqual(meta('meta[name="twitter:card"]'), "summary_large_image");
  const img = meta('meta[property="og:image"]');
  assert.ok(fs.existsSync(path.join(RAIZ, path.basename(img))), "imagem existe no repositório");
  const png = fs.readFileSync(path.join(RAIZ, "og-imagem.png"));
  assert.strictEqual(png.readUInt32BE(16), 1200);
  assert.strictEqual(png.readUInt32BE(20), 630);
});
