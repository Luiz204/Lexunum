// Harness de testes headless do Lex Unum: carrega o index.html no jsdom com Supabase, Neon e pdf.js simulados.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const RAIZ = path.join(__dirname, "..");
const HTML = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");

/* ---------- Acervo (Neon) simulado ---------- */
const LEIS = [
  { codigo: "CF", nome: "Constituição Federal", norma: "CF/1988", url: "https://www.planalto.gov.br/cf", total_artigos: 250, categoria: "Constituição" },
  { codigo: "CC", nome: "Código Civil", norma: "Lei 10.406/2002", url: "https://www.planalto.gov.br/cc", total_artigos: 2046, categoria: "Códigos" },
  { codigo: "CE", nome: "Código Eleitoral", norma: "Lei 4.737/1965", url: "https://www.planalto.gov.br/ce", total_artigos: 387, categoria: "Códigos" },
];
const DISPOSITIVOS = [
  { id: 1, lei_codigo: "CF", numero: "1", texto: "A República Federativa do Brasil, formada pela união indissolúvel...", url: "https://www.planalto.gov.br/cf#art1", titulo: "Título I", capitulo: null, secao: null },
  { id: 2, lei_codigo: "CF", numero: "5", texto: "Todos são iguais perante a lei...", url: "https://www.planalto.gov.br/cf#art5", titulo: "Título II", capitulo: null, secao: null },
  { id: 3, lei_codigo: "CC", numero: "927", texto: "Aquele que, por ato ilícito, causar dano a outrem, fica obrigado a repará-lo.", url: "https://www.planalto.gov.br/cc#art927", titulo: null, capitulo: null, secao: null },
];
const PRECEDENTES = [
  { id: "SV-1", tipo: "sumula_vinculante", tribunal: "STF", numero: "1", titulo: null, texto: "Ofende a garantia constitucional do ato jurídico perfeito...", area: "Civil", situacao: "Vigente", data_ref: "2007", url: "https://portal.stf.jus.br/sv1" },
  { id: "STJ-SUM-54", tipo: "sumula_stj", tribunal: "STJ", numero: "54", titulo: null, texto: "Os juros moratórios fluem a partir do evento danoso, em caso de responsabilidade extracontratual.", area: "Civil", situacao: "Vigente", data_ref: "1992", url: "https://scon.stj.jus.br/sum54" },
];

function jwtFalso() {
  const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return b({ alg: "none" }) + "." + b({ exp: Math.floor(Date.now() / 1000) + 3600 }) + ".x";
}

function resposta(corpo, status = 200, tipo = "application/json") {
  const texto = typeof corpo === "string" ? corpo : JSON.stringify(corpo);
  return {
    ok: status >= 200 && status < 300, status,
    headers: { get: (h) => (h.toLowerCase() === "content-type" ? tipo : null) },
    json: async () => JSON.parse(texto), text: async () => texto,
  };
}

function neonFetch(url, opcoes = {}, log) {
  const u = new URL(url);
  log.push({ url: u.pathname + u.search, body: opcoes.body });
  if (u.pathname.endsWith("/token/anonymous")) return resposta({ token: jwtFalso() });
  const p = u.pathname.replace(/.*\/rest\/v1/, "");
  const q = u.searchParams;
  if (p === "/leis") return resposta(LEIS);
  if (p === "/dispositivos") {
    let r = DISPOSITIVOS;
    const lei = (q.get("lei_codigo") || "").replace(/^eq\./, "");
    const num = (q.get("numero") || "").replace(/^eq\./, "");
    if (lei) r = r.filter((d) => d.lei_codigo === lei);
    if (num) r = r.filter((d) => d.numero === num);
    if (Number(q.get("offset") || 0) > 0) r = [];
    return resposta(r);
  }
  if (p === "/rpc/buscar_dispositivos") {
    const { q: termo } = JSON.parse(opcoes.body || "{}");
    return resposta(DISPOSITIVOS.filter((d) => d.texto.toLowerCase().includes(String(termo).toLowerCase().split(" ")[0]))
      .map((d) => ({ ...d, lei_nome: "x", trecho: "<mark>" + d.texto.slice(0, 20) + "</mark>" })));
  }
  if (p === "/rpc/contar_precedentes") return resposta([{ tipo: "sumula_vinculante", total: 1 }, { tipo: "sumula_stj", total: 1 }]);
  if (p === "/rpc/buscar_precedentes") return resposta(PRECEDENTES.map((x) => ({ ...x, trecho: x.texto })));
  if (p === "/precedentes") {
    const tipo = (q.get("tipo") || "").replace(/^eq\./, "");
    const ids = (q.get("id") || "").replace(/^(eq|in)\./, "").replace(/[()]/g, "").split(",").filter(Boolean);
    let r = PRECEDENTES;
    if (tipo) r = r.filter((x) => x.tipo === tipo);
    if (ids.length) r = r.filter((x) => ids.includes(x.id));
    return resposta(r.map((x) => ({ ...x, detalhes: "Detalhe de teste", extra: { relator: "Min. Teste" } })));
  }
  return resposta({ message: "rota não simulada " + p }, 404);
}

/* ---------- Supabase simulado ---------- */
function criarSupabaseFalso(cfg) {
  const db = cfg.db; // { tabela: [linhas] }
  const chamadas = [];
  let ouvinteAuth = null;
  const usuario = cfg.usuario || null;
  const sessao = usuario ? { user: usuario, access_token: "tok-" + usuario.id } : null;

  function consulta(tabela) {
    const filtros = [];
    let acao = "select", payload = null, ordem = null, limite = null, unico = false, faixa = null;
    const api = {
      select() { return api; },
      insert(v) { acao = "insert"; payload = v; return api; },
      update(v) { acao = "update"; payload = v; return api; },
      upsert(v) { acao = "upsert"; payload = v; return api; },
      delete() { acao = "delete"; return api; },
      eq(c, v) { filtros.push((l) => l[c] === v); return api; },
      gte(c, v) { filtros.push((l) => l[c] >= v); return api; },
      in(c, v) { filtros.push((l) => v.includes(l[c])); return api; },
      order(c, o = {}) { ordem = [c, o.ascending !== false]; return api; },
      limit(n) { limite = n; return api; },
      range(a, b) { faixa = [a, b]; return api; },
      maybeSingle() { unico = true; return api; },
      single() { unico = true; return api; },
      then(res, rej) {
        chamadas.push({ tabela, acao, payload });
        if (cfg.falharTabelas && cfg.falharTabelas.includes(tabela)) return Promise.resolve({ data: null, error: { message: "falha simulada" } }).then(res, rej);
        db[tabela] = db[tabela] || [];
        if (acao === "insert" || acao === "upsert") {
          const linhas = (Array.isArray(payload) ? payload : [payload]).map((l) => ({ created_at: new Date().toISOString(), ...l }));
          db[tabela].push(...linhas);
          return Promise.resolve({ data: linhas, error: null }).then(res, rej);
        }
        let r = db[tabela].filter((l) => filtros.every((f) => f(l)));
        if (ordem) r = [...r].sort((a, b) => (a[ordem[0]] > b[ordem[0]] ? 1 : -1) * (ordem[1] ? 1 : -1));
        if (limite) r = r.slice(0, limite);
        if (faixa) r = r.slice(faixa[0], faixa[1] + 1);
        return Promise.resolve({ data: unico ? r[0] || null : r, error: null }).then(res, rej);
      },
    };
    return api;
  }

  return {
    chamadas,
    from: (t) => consulta(t),
    rpc: async (fn, args) => {
      chamadas.push({ rpc: fn, args });
      if (cfg.rpc && cfg.rpc[fn]) return cfg.rpc[fn](args, db);
      return { data: null, error: { message: "rpc não simulada: " + fn } };
    },
    functions: {
      invoke: async (nome, op) => {
        chamadas.push({ funcao: nome, body: op && op.body });
        if (cfg.funcoes && cfg.funcoes[nome]) return cfg.funcoes[nome](op && op.body);
        return { data: null, error: { message: "função não simulada" } };
      },
    },
    auth: {
      getSession: async () => ({ data: { session: sessao } }),
      getUser: async () => ({ data: { user: usuario } }),
      onAuthStateChange: (cb) => { ouvinteAuth = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      signInWithPassword: async ({ email, password }) => {
        chamadas.push({ auth: "signIn", email });
        if (cfg.erroLogin) return { data: {}, error: { message: cfg.erroLogin } };
        return { data: { user: { id: "u-login", email } }, error: null };
      },
      signUp: async (args) => {
        chamadas.push({ auth: "signUp", ...args });
        if (cfg.erroCadastro) return { data: {}, error: { message: cfg.erroCadastro } };
        return { data: { user: { id: "u-novo", email: args.email, identities: [{}] }, session: null }, error: null };
      },
      signInWithOAuth: async (args) => { chamadas.push({ auth: "oauth", ...args }); return { data: {}, error: null }; },
      resetPasswordForEmail: async (email, op) => { chamadas.push({ auth: "reset", email, op }); return { data: {}, error: null }; },
      resend: async (args) => { chamadas.push({ auth: "resend", ...args }); return { data: {}, error: null }; },
      updateUser: async (args) => { chamadas.push({ auth: "updateUser", ...args }); return { data: { user: usuario }, error: null }; },
      signOut: async () => { chamadas.push({ auth: "signOut" }); return { error: null }; },
      _disparar: (evento, s) => ouvinteAuth && ouvinteAuth(evento, s),
    },
  };
}

/* ---------- Carregar o app ---------- */
// Fecha as janelas ao fim de cada arquivo de teste (cronômetros do simulado mantêm o processo vivo).
const JANELAS = [];
try { require("node:test").after(() => JANELAS.forEach((w) => { try { w.close(); } catch (e) {} })); } catch (e) {}
function carregarApp(op = {}) {
  const neonLog = [];
  const outrosFetch = [];
  const cfgSupa = { db: op.db || {}, usuario: op.usuario, rpc: op.rpc, funcoes: op.funcoes, erroLogin: op.erroLogin, erroCadastro: op.erroCadastro, falharTabelas: op.falharTabelas };
  const supa = criarSupabaseFalso(cfgSupa);
  const dom = new JSDOM(HTML, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    url: op.url || "https://lexunum.vercel.app/",
    beforeParse(w) {
      w.supabase = { createClient: () => supa };
      w.pdfjsLib = { GlobalWorkerOptions: {}, getDocument: () => ({ promise: Promise.reject(new Error("pdf não simulado")) }) };
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.matchMedia = w.matchMedia || ((q) => ({ matches: !!(op.larguraCelular && /max-width/.test(q)), media: q, addEventListener() {}, removeEventListener() {} }));
      Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async (t) => { w.__copiado = t; } }, configurable: true });
      if (op.antes) op.antes(w);
      if (op.localStorage) Object.entries(op.localStorage).forEach(([k, v]) => w.localStorage.setItem(k, v));
      w.fetch = async (url, opcoes = {}) => {
        const s = String(url);
        if (s.includes("neon.tech")) {
          if (op.semRede || op.neonFora) throw new TypeError("Failed to fetch");
          return neonFetch(s, opcoes, neonLog);
        }
        outrosFetch.push({ url: s, opcoes });
        if (op.rotas) for (const [padrao, fn] of Object.entries(op.rotas)) if (s.includes(padrao)) return fn(s, opcoes);
        // arquivos estáticos do próprio site (carregamento sob demanda)
        const rel = s.replace(/^https?:\/\/[^/]+\//, "").replace(/^\//, "").split("?")[0];
        const arq = path.join(RAIZ, rel);
        if (!op.semRede && rel && !rel.startsWith("api/") && fs.existsSync(arq) && fs.statSync(arq).isFile()) return resposta(fs.readFileSync(arq, "utf8"));
        if (op.semRede) throw new TypeError("Failed to fetch");
        return resposta({ erro: "não simulado" }, 404);
      };
    },
  });
  const w = dom.window;
  JANELAS.push(w);
  const erros = [];
  w.addEventListener("error", (e) => erros.push(e.message));
  return { dom, w, doc: w.document, supa, neonLog, outrosFetch, erros, db: cfgSupa.db };
}

const esperar = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function estabilizar(n = 8) { for (let i = 0; i < n; i++) await esperar(1); }
function clicar(w, el) {
  if (!el) throw new Error("elemento não encontrado para clicar");
  el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
}
function ir(app, view) { app.w.eval(`goToView(${JSON.stringify(view)})`); }
function texto(app) { return app.doc.getElementById("viewRoot").textContent; }

module.exports = { carregarApp, estabilizar, esperar, clicar, ir, texto, LEIS, DISPOSITIVOS, PRECEDENTES, RAIZ };
