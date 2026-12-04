// Notícias do Direito: busca o RSS do Google Notícias, faz o parse e guarda cache de 30 minutos.
// Função serverless da Vercel (Node). Sem dependências e sem parâmetros do usuário nas URLs buscadas.
const FONTES = [
  { nome: "Migalhas", query: "site:migalhas.com.br" },
  { nome: "Conjur", query: "site:conjur.com.br" },
  { nome: "JOTA", query: "site:jota.info" },
  { nome: "STF", query: "site:stf.jus.br" },
  { nome: "STJ", query: "site:stj.jus.br" },
];
const POR_FONTE = 6;
const CACHE_MS = 30 * 60 * 1000;
let cache = { em: 0, dados: null };

function urlRss(query) {
  return "https://news.google.com/rss/search?q=" + encodeURIComponent(query + " when:3d") + "&hl=pt-BR&gl=BR&ceid=BR:pt-419";
}
const ENTIDADES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decodificar(s) {
  return String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n.toLowerCase()] ?? m)
    .trim();
}
function campo(item, tag) {
  // sem regex dinâmica: localiza <tag ...>conteúdo</tag>
  const ini = item.search(new RegExp("<" + tag + "[ >]", "i"));
  if (ini < 0) return "";
  const abre = item.indexOf(">", ini);
  const fecha = item.toLowerCase().indexOf("</" + tag.toLowerCase() + ">", abre);
  return abre < 0 || fecha < 0 ? "" : decodificar(item.slice(abre + 1, fecha));
}
function parseRss(xml, fonte) {
  const itens = [];
  const re = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) && itens.length < POR_FONTE) {
    const bloco = m[1];
    let titulo = campo(bloco, "title");
    const origem = campo(bloco, "source");
    if (origem && titulo.endsWith(" - " + origem)) titulo = titulo.slice(0, -(origem.length + 3));
    const link = campo(bloco, "link");
    const data = campo(bloco, "pubDate");
    if (!titulo || !/^https?:\/\//i.test(link)) continue;
    itens.push({ titulo, link, data: data ? new Date(data).toISOString() : null, fonte });
  }
  return itens;
}
async function buscarFonte(f, fetchFn) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetchFn(urlRss(f.query), { signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0 (compatible; LexUnum/1.0)" } });
    if (!r.ok) return [];
    return parseRss(await r.text(), f.nome);
  } catch (e) {
    return [];
  } finally { clearTimeout(t); }
}
async function obterNoticias(fetchFn = fetch, agora = Date.now()) {
  if (cache.dados && agora - cache.em < CACHE_MS) return { ...cache.dados, cache: true };
  const listas = await Promise.all(FONTES.map((f) => buscarFonte(f, fetchFn)));
  const itens = listas.flat().sort((a, b) => String(b.data).localeCompare(String(a.data)));
  const dados = { itens, atualizado_em: new Date(agora).toISOString() };
  if (itens.length) cache = { em: agora, dados }; // não guarda falha geral
  return { ...dados, cache: false };
}

module.exports = async function handler(req, res) {
  if (req.method && req.method !== "GET") { res.statusCode = 405; res.end(); return; }
  const dados = await obterNoticias();
  res.statusCode = dados.itens.length ? 200 : 502;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", dados.itens.length ? "public, s-maxage=1800, stale-while-revalidate=600" : "no-store");
  res.end(JSON.stringify(dados));
};
module.exports.parseRss = parseRss;
module.exports.obterNoticias = obterNoticias;
module.exports._limparCache = () => { cache = { em: 0, dados: null }; };
