// Harness de testes headless do Lex Unum: carrega o index.html no jsdom com Neon (Data API pelo cliente supabase-js, Neon Auth, /api) e pdf.js simulados.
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

function resposta(corpo, status = 200, tipo = "application/json", extras = {}) {
  const texto = typeof corpo === "string" ? corpo : JSON.stringify(corpo);
  return {
    ok: status >= 200 && status < 300, status,
    headers: { get: (h) => (h.toLowerCase() === "content-type" ? tipo : (extras[h.toLowerCase()] ?? null)) },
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
    auth: new Proxy({}, { get() { throw new Error("o site não deve usar o login do Supabase"); } }),
  };
}

/* ---------- Neon Auth simulado ----------
   cfg.usuario: sessão já aberta; cfg.erroLogin / cfg.erroCadastro: código de erro do Neon Auth (ex.: INVALID_EMAIL_OR_PASSWORD).
   Código de e-mail válido nos testes: 123456. As chamadas ficam em supa.chamadas como { auth, ...corpo }. */
function criarAuthFalso(cfg, chamadas) {
  let logado = cfg.usuario || null;
  const nomes = { "/sign-in/email": "signIn", "/sign-up/email": "signUp", "/sign-in/social": "oauth", "/sign-out": "signOut",
    "/email-otp/verify-email": "verificar", "/email-otp/send-verification-otp": "reenviar", "/forget-password/email-otp": "esqueci",
    "/email-otp/reset-password": "redefinir", "/get-session": "sessao" };
  const erro = (code, status = 400) => resposta({ code, message: code }, status);
  return (u, opcoes) => {
    const rota = u.pathname.replace(/.*\/auth/, "");
    const corpo = opcoes.body ? JSON.parse(opcoes.body) : {};
    if (rota !== "/token/anonymous") chamadas.push({ auth: nomes[rota] || rota, endereco: u.origin + u.pathname, credenciais: opcoes.credentials, verificador: u.searchParams.get("neon_auth_session_verifier"), ...corpo });
    switch (rota) {
      case "/token/anonymous": return resposta({ token: jwtFalso() });
      case "/get-session":
        if (u.searchParams.get("neon_auth_session_verifier") && cfg.usuarioGoogle) logado = cfg.usuarioGoogle;
        return logado ? resposta({ session: { id: "s1" }, user: logado }, 200, "application/json", { "set-auth-jwt": jwtFalso() }) : resposta("null");
      case "/sign-in/email":
        if (cfg.erroLogin) return erro(cfg.erroLogin, cfg.erroLogin === "EMAIL_NOT_VERIFIED" ? 403 : 401);
        logado = { id: "u-login", email: corpo.email, name: "x" };
        return resposta({ redirect: false, token: "t", user: logado });
      case "/sign-up/email":
        if (cfg.erroCadastro) return erro(cfg.erroCadastro);
        return resposta({ token: null, user: { id: "u-novo", email: corpo.email, emailVerified: false } });
      case "/email-otp/verify-email":
        if (corpo.otp !== "123456") return erro("INVALID_OTP");
        logado = { id: "u-novo", email: corpo.email, name: "x" };
        return resposta({ status: true, token: "t", user: logado });
      case "/email-otp/reset-password":
        return corpo.otp === "123456" ? resposta({ success: true }) : erro("INVALID_OTP");
      case "/sign-in/social": return resposta({ url: "https://accounts.google.test/o/oauth", redirect: true });
      case "/sign-out": logado = null; return resposta({ success: true });
      default: return resposta({ success: true });
    }
  };
}

/* ---------- Carregar o app ---------- */
// Fecha as janelas ao fim de cada arquivo de teste (cronômetros do simulado mantêm o processo vivo).
const JANELAS = [];
try { require("node:test").after(() => JANELAS.forEach((w) => { try { w.close(); } catch (e) {} })); } catch (e) {}
function carregarApp(op = {}) {
  const neonLog = [];
  const outrosFetch = [];
  const cfgSupa = { db: op.db || {}, usuario: op.usuario, usuarioGoogle: op.usuarioGoogle, rpc: op.rpc, funcoes: op.funcoes, erroLogin: op.erroLogin, erroCadastro: op.erroCadastro, falharTabelas: op.falharTabelas };
  // aceite dos termos já registrado (antes ficava nos metadados do usuário do Supabase)
  if (op.usuario && op.usuario.user_metadata && op.usuario.user_metadata.termos_aceitos_em) {
    cfgSupa.db.perfis = cfgSupa.db.perfis || [];
    cfgSupa.db.perfis.push({ user_id: op.usuario.id, termos_aceitos_em: op.usuario.user_metadata.termos_aceitos_em });
  }
  const supa = criarSupabaseFalso(cfgSupa);
  const authFalso = criarAuthFalso(cfgSupa, supa.chamadas);
  const dom = new JSDOM(HTML, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    url: op.url || "https://lexunum.vercel.app/",
    beforeParse(w) {
      w.supabase = { createClient: () => supa };
      // vendas abertas nos testes do checkout; op.vendasFechadas testa o modo "Assinaturas em breve"
      w.LEXUNUM_VENDAS_ABERTAS = !op.vendasFechadas;
      w.pdfjsLib = { GlobalWorkerOptions: {}, getDocument: () => ({ promise: Promise.reject(new Error("pdf não simulado")) }) };
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.matchMedia = w.matchMedia || ((q) => ({ matches: !!(op.larguraCelular && /max-width/.test(q)), media: q, addEventListener() {}, removeEventListener() {} }));
      Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async (t) => { w.__copiado = t; } }, configurable: true });
      if (op.antes) op.antes(w);
      if (op.localStorage) Object.entries(op.localStorage).forEach(([k, v]) => w.localStorage.setItem(k, v));
      w.fetch = async (url, opcoes = {}) => {
        const s = String(url);
        if (/^(https?:\/\/[^/]+)?\/api\/auth\//.test(s)) { // login: proxy do Neon Auth no domínio do site
          if (op.semRede) throw new TypeError("Failed to fetch");
          return authFalso(new URL(s, "https://lexunum.vercel.app"), opcoes);
        }
        if (s.includes("neon.tech")) {
          if (op.semRede) throw new TypeError("Failed to fetch");
          if (s.includes("neonauth")) {
            const u = new URL(s);
            if (op.neonFora && u.pathname.endsWith("/token/anonymous")) throw new TypeError("Failed to fetch");
            return authFalso(u, opcoes);
          }
          if (op.neonFora) throw new TypeError("Failed to fetch");
          return neonFetch(s, opcoes, neonLog);
        }
        outrosFetch.push({ url: s, opcoes });
        // funções do servidor (/api): respondem com cfg.funcoes[nome](corpo) -> { data, error }
        const api = s.match(/\/api\/([a-z-]+)/);
        if (api && api[1] !== "noticias" && !(op.rotas && Object.keys(op.rotas).some((k) => s.includes(k)))) {
          const corpo = opcoes.body ? JSON.parse(opcoes.body) : undefined;
          supa.chamadas.push({ funcao: api[1], body: corpo, autorizacao: (opcoes.headers || {}).Authorization || null });
          if (op.semRede) throw new TypeError("Failed to fetch");
          if (!(op.funcoes && op.funcoes[api[1]])) return resposta({ erro: "função não simulada" }, 404);
          const r = await op.funcoes[api[1]](corpo);
          if (r && r.error) return resposta(r.data || { erro: r.error.message }, r.error.status || 400);
          return resposta(r ? r.data : null);
        }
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
