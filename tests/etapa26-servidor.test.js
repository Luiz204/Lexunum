// Funções da Vercel (api/): rotas com banco, Mercado Pago e IA simulados.
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { pathToFileURL } = require("url");

const RAIZ = path.join(__dirname, "..");
const rotas = () => import(pathToFileURL(path.join(RAIZ, "api", "_lib", "rotas.mjs")).href);
const servidor = () => import(pathToFileURL(path.join(RAIZ, "api", "_lib", "servidor.mjs")).href);
const assistenteMod = () => import(pathToFileURL(path.join(RAIZ, "api", "_lib", "assistente.mjs")).href);

const USER = { id: "11111111-1111-1111-1111-111111111111", email: "aluno@exemplo.com" };
const req = (corpo, url = "https://lexunum.vercel.app/api/x", headers = {}) =>
  new Request(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(corpo || {}) });

/* Banco simulado: responde às consultas usadas pelas rotas. */
function sqlFalso(estado) {
  const log = [];
  return {
    log,
    async query(texto, p = []) {
      log.push(texto);
      if (/minhas_cotas_de/.test(texto)) return [{ c: estado.cotas }];
      if (/consumir_cota_de/.test(texto)) { estado.consumos.push(p[1]); return [{ c: { permitido: true, usado: 1, limite: 10 } }]; }
      if (/from public\.assinaturas/.test(texto)) return estado.assinatura ? [estado.assinatura] : [];
      if (/insert into public\.assinaturas/.test(texto)) { estado.salvas.push(p); return []; }
      if (/from public\.pratica_enunciados/.test(texto)) return [{ id: "e1", tipo: "discursiva", nota_maxima: "1.25", enunciado: "Enunciado", titulo: "T", area: "Civil" }];
      if (/from public\.pratica_espelhos/.test(texto)) return [{ enunciado_id: "e1", itens: [{ id: "a", descricao: "Item A", pontos: 125, refs: [] }] }];
      if (/insert into public\.correcoes/.test(texto)) { estado.correcoes.push(p); return [{ id: "c1", created_at: new Date("2026-12-06T12:00:00Z") }]; }
      return [];
    },
  };
}
function deps(estado, extra = {}) {
  const sql = sqlFalso(estado);
  return {
    sql, usuario: async () => estado.usuario, site: "https://lexunum.vercel.app", segredoWebhook: () => "segredo",
    mp: () => ({ sandbox: true, post: async (c, b) => { estado.mp.push({ c, b }); return { id: "pre-1", sandbox_init_point: "https://mp.test/pagar" }; } }),
    ia: () => ({
      messages: { create: async (p) => { estado.ia.push(p); return { content: [{ type: "text", text: "Use a petição inicial (CPC, art. 319)." }] }; } },
      beta: { messages: { create: async (p) => { estado.ia.push(p); return { model: "claude-opus-5-5", stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify({ itens: [{ id: "a", situacao: "atendido", pontos: 1.25, comentario: "Bom" }], comentario_geral: "ok", artigos_faltantes: [], pontos_fortes: [], melhorias: [] }) }] }; } } },
    }),
    ...extra,
  };
}
const novoEstado = (o = {}) => ({ usuario: USER, cotas: { plano: "gratuito" }, assinatura: null, consumos: [], salvas: [], correcoes: [], mp: [], ia: [], ...o });

test("servidor: sem token ou com token inválido não há usuário", async () => {
  const { usuarioDaRequisicao } = await servidor();
  assert.strictEqual(await usuarioDaRequisicao(req({})), null);
  assert.strictEqual(await usuarioDaRequisicao(req({}, undefined, { authorization: "Bearer nao-e-um-jwt" })), null);
});

test("mp-assinar: exige login, recusa plano inválido e cria o checkout com o webhook da Vercel", async () => {
  const { assinar } = await rotas();
  let e = novoEstado({ usuario: null });
  assert.strictEqual((await assinar(req({ preco_id: "oab_mensal" }), deps(e))).status, 401);
  e = novoEstado();
  assert.strictEqual((await assinar(req({ preco_id: "plano_x" }), deps(e))).status, 400);
  const r = await assinar(req({ preco_id: "oab_mensal", teste: true }), deps(e));
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(await r.json(), { url: "https://mp.test/pagar", teste: true });
  assert.strictEqual(e.mp[0].c, "/preapproval");
  assert.strictEqual(e.salvas.length, 1, "assinatura pendente gravada");
  await assinar(req({ preco_id: "oab_semestral" }), deps(e));
  assert.strictEqual(e.mp[1].c, "/checkout/preferences");
  assert.strictEqual(e.mp[1].b.notification_url, "https://lexunum.vercel.app/api/mp-webhook");
});

test("mp-webhook: assinatura (x-signature) inválida é recusada", async () => {
  const { webhook } = await rotas();
  const r = await webhook(new Request("https://lexunum.vercel.app/api/mp-webhook?type=payment&data.id=1", {
    method: "POST", headers: { "x-signature": "ts=1,v1=errado", "x-request-id": "r1" }, body: "{}" }), deps(novoEstado()));
  assert.strictEqual(r.status, 401);
});

test("corrigir-peca: só plano OAB; corrige, consome a cota e grava a correção", async () => {
  const { corrigir } = await rotas();
  let e = novoEstado();
  let r = await corrigir(req({ enunciado_id: "e1", resposta: "x" }), deps(e));
  assert.strictEqual(r.status, 403);
  assert.strictEqual(e.ia.length, 0, "não chama a IA sem o plano");
  e = novoEstado({ cotas: { plano: "oab", correcao_peca: { usado: 10, limite: 10 } } });
  assert.strictEqual((await corrigir(req({ enunciado_id: "e1", resposta: "x" }), deps(e))).status, 429);
  e = novoEstado({ cotas: { plano: "oab", correcao_peca: { usado: 0, limite: 10 } } });
  r = await corrigir(req({ enunciado_id: "e1", resposta: "Resposta da discursiva com fundamentos suficientes. ".repeat(10) }), deps(e));
  const j = await r.json();
  assert.strictEqual(r.status, 200, JSON.stringify(j));
  assert.strictEqual(j.nota, 1.25);
  assert.strictEqual(j.id, "c1");
  assert.deepStrictEqual(e.consumos, ["correcao_peca"]);
  assert.strictEqual(e.correcoes.length, 1);
});

test("peca-assistant: exige login, respeita o limite diário e devolve o texto no formato do site", async () => {
  const { assistente } = await rotas();
  const corpo = { mensagens: [{ role: "user", content: "Qual peça cabe?" }], tipoPeca: "Petição inicial" };
  let e = novoEstado({ usuario: null });
  assert.strictEqual((await assistente(req(corpo), deps(e))).status, 401);
  e = novoEstado({ cotas: { plano: "gratuito", assistente_ia: { usado: 20, limite: 20 } } });
  assert.strictEqual((await assistente(req(corpo), deps(e))).status, 429);
  e = novoEstado({ cotas: { plano: "gratuito", assistente_ia: { usado: 0, limite: 20 } } });
  const r = await assistente(req(corpo), deps(e));
  assert.strictEqual(r.status, 200);
  assert.match((await r.json()).content[0].text, /art\. 319/);
  assert.deepStrictEqual(e.consumos, ["assistente_ia"]);
  assert.match(e.ia[0].messages[0].content, /^Tipo de peça: Petição inicial/);
});

test("assistente: conversa vazia ou terminando na resposta da IA é recusada; histórico é limitado", async () => {
  const { prepararConversa, LIMITE_MENSAGENS } = await assistenteMod();
  assert.ok(prepararConversa([], "").erro);
  assert.ok(prepararConversa([{ role: "user", content: "a" }, { role: "assistant", content: "b" }]).erro);
  const longa = Array.from({ length: 50 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "m" + i }));
  const r = prepararConversa(longa.concat({ role: "user", content: "fim" }));
  assert.ok(r.mensagens.length <= LIMITE_MENSAGENS);
  assert.strictEqual(r.mensagens[0].role, "user");
});

/* ---------- Proxy do Neon Auth (/api/auth) ---------- */
const proxy = () => import(pathToFileURL(path.join(RAIZ, "api", "_lib", "proxy-auth.mjs")).href);

test("proxy de login: cookie do Neon vira cookie do site (sem Domain/Partitioned, SameSite=Lax)", async () => {
  const { cookieDoSite, cookiesDoNeon } = await proxy();
  assert.strictEqual(
    cookieDoSite("__Secure-neon-auth.session_token=abc; Max-Age=604800; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Domain=neon.tech"),
    "__Secure-neon-auth.session_token=abc; Max-Age=604800; Path=/; HttpOnly; Secure; SameSite=Lax");
  assert.strictEqual(cookiesDoNeon("ph_x=1; __Secure-neon-auth.session_token=abc; outro=2"), "__Secure-neon-auth.session_token=abc");
});

test("proxy de login: repassa rota, corpo, origem e cookies; devolve JWT e cookies; recusa rotas fora da lista", async () => {
  const { proxyAuth } = await proxy();
  const vistos = [];
  const buscar = async (url, op) => {
    vistos.push({ url, op });
    const h = new Headers({ "content-type": "application/json", "set-auth-jwt": "jwt.de.teste" });
    h.append("set-cookie", "__Secure-neon-auth.session_token=novo; Path=/; HttpOnly; Secure; SameSite=None; Partitioned");
    return new Response(JSON.stringify({ ok: 1 }), { status: 200, headers: h });
  };
  const req = new Request("https://lexunum.vercel.app/api/auth?caminho=get-session&neon_auth_session_verifier=v1", {
    headers: { origin: "https://lexunum.vercel.app", cookie: "__Secure-neon-auth.session_challenge=c; ph=1" } });
  const r = await proxyAuth(req, { base: "https://auth.teste/neondb/auth", buscar });
  assert.strictEqual(vistos[0].url, "https://auth.teste/neondb/auth/get-session?neon_auth_session_verifier=v1");
  assert.strictEqual(vistos[0].op.headers.get("cookie"), "__Secure-neon-auth.session_challenge=c");
  assert.strictEqual(vistos[0].op.headers.get("origin"), "https://lexunum.vercel.app");
  assert.strictEqual(r.headers.get("set-auth-jwt"), "jwt.de.teste");
  assert.match(r.headers.get("set-cookie"), /SameSite=Lax$/);
  assert.doesNotMatch(r.headers.get("set-cookie"), /Partitioned/);

  const post = await proxyAuth(new Request("https://lexunum.vercel.app/api/auth/sign-in/email", { method: "POST", body: '{"email":"a@b.com"}', headers: { "content-type": "application/json" } }), { base: "https://auth.teste/neondb/auth", buscar });
  assert.strictEqual(post.status, 200);
  assert.strictEqual(vistos[1].url, "https://auth.teste/neondb/auth/sign-in/email");
  assert.strictEqual(vistos[1].op.body, '{"email":"a@b.com"}');

  const fora = await proxyAuth(new Request("https://lexunum.vercel.app/api/auth?caminho=admin/list-users"), { buscar });
  assert.strictEqual(fora.status, 404);
  assert.strictEqual(vistos.length, 2);
});

test("chave ausente na Vercel: as funções respondem 503 com mensagem clara", async () => {
  const { assistente, webhook } = await rotas();
  const e = novoEstado({ cotas: { plano: "gratuito", assistente_ia: { usado: 0, limite: 20 } } });
  const semChave = () => { throw new Error("variável de ambiente ANTHROPIC_API_KEY não configurada"); };
  const r = await assistente(req({ mensagens: [{ role: "user", content: "oi" }] }), deps(e, { ia: semChave }));
  assert.strictEqual(r.status, 503);
  assert.match((await r.json()).erro, /ainda não foi ativado/);
  const w = await webhook(new Request("https://lexunum.vercel.app/api/mp-webhook?type=payment&data.id=1", { method: "POST", body: "{}" }),
    deps(novoEstado(), { segredoWebhook: () => { throw new Error("variável de ambiente MP_WEBHOOK_SECRET não configurada"); } }));
  assert.strictEqual(w.status, 503);
});
