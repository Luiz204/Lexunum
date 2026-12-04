// 1.9 — /api/noticias: RSS do Google Notícias com cache de 30 minutos; tela de notícias usa a função.
const test = require("node:test");
const assert = require("node:assert");
const noticias = require("../api/noticias.js");
const { carregarApp, estabilizar, ir, texto } = require("./helpers");

const RSS = (fonte, n = 2) => `<?xml version="1.0"?><rss><channel>${Array.from({ length: n }, (_, i) => `<item><title>Notícia ${i} &amp; &#233;tica - ${fonte}</title><link>https://news.google.com/a/${fonte}${i}</link><pubDate>Thu, 0${i + 1} Dec 2026 10:00:00 GMT</pubDate><source url="https://x">${fonte}</source></item>`).join("")}<item><title><![CDATA[Sem link]]></title><link>javascript:alert(1)</link></item></channel></rss>`;
function fetchFalso(contador) {
  return async (url) => { contador.n++; const fonte = decodeURIComponent(url).match(/site:([a-z]+)/)[1]; return { ok: true, text: async () => RSS(fonte) }; };
}

test("parse do RSS: título sem o nome da fonte, entidades decodificadas e links inseguros descartados", () => {
  const itens = noticias.parseRss(RSS("migalhas", 2), "Migalhas");
  assert.strictEqual(itens.length, 2);
  assert.strictEqual(itens[0].titulo, "Notícia 0 & ética");
  assert.strictEqual(itens[0].fonte, "Migalhas");
  assert.ok(itens.every((i) => i.link.startsWith("https://")));
});

test("cache de 30 minutos: a segunda chamada não busca de novo; depois de 30 min, busca", async () => {
  noticias._limparCache();
  const c = { n: 0 };
  const t0 = Date.parse("2026-12-04T12:00:00Z");
  const a = await noticias.obterNoticias(fetchFalso(c), t0);
  assert.strictEqual(a.itens.length, 10);
  assert.strictEqual(c.n, 5);
  const b = await noticias.obterNoticias(fetchFalso(c), t0 + 29 * 60000);
  assert.strictEqual(b.cache, true);
  assert.strictEqual(c.n, 5);
  await noticias.obterNoticias(fetchFalso(c), t0 + 31 * 60000);
  assert.strictEqual(c.n, 10);
});

test("falha geral não é guardada em cache e o handler responde com Cache-Control", async () => {
  noticias._limparCache();
  const vazio = await noticias.obterNoticias(async () => ({ ok: false }), Date.now());
  assert.strictEqual(vazio.itens.length, 0);
  const c = { n: 0 };
  const cheio = await noticias.obterNoticias(fetchFalso(c), Date.now());
  assert.strictEqual(cheio.cache, false, "tentou de novo depois da falha");
  const cab = {};
  const res = { setHeader: (k, v) => (cab[k] = v), end: (b) => (res.corpo = b) };
  await noticias({ method: "GET" }, res);
  assert.strictEqual(res.statusCode, 200);
  assert.match(cab["Cache-Control"], /s-maxage=1800/);
  assert.strictEqual(JSON.parse(res.corpo).itens.length, 10);
});

test("tela de notícias usa /api/noticias (não depende mais do rss2json)", async () => {
  const app = carregarApp({ rotas: { "/api/noticias": async () => ({ ok: true, json: async () => ({ itens: [{ titulo: "<b>Manchete</b> do STF", link: "https://stf.jus.br/x", data: "2026-12-04T10:00:00Z", fonte: "STF" }] }) }) } });
  ir(app, "noticias");
  await estabilizar(10);
  assert.ok(app.outrosFetch.some((f) => f.url === "/api/noticias"));
  assert.ok(!app.outrosFetch.some((f) => f.url.includes("rss2json")));
  assert.match(texto(app), /<b>Manchete<\/b> do STF/, "título escapado, não vira HTML");
  assert.strictEqual(app.doc.querySelector("#viewRoot a[href^='https://stf']").textContent, "<b>Manchete</b> do STF");
});
