// 1.3 — Conta (Neon Auth): cadastro com código por e-mail, esqueci a senha com código, Google e mensagens em português.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
function preencher(app, campos) { for (const [id, v] of Object.entries(campos)) $(app, id).value = v; }
const chamada = (app, nome) => app.supa.chamadas.find((c) => c.auth === nome);

test("erros do Neon Auth viram mensagens claras em português", () => {
  const app = carregarApp();
  const t = (code, m = "", status) => app.w.eval(`traduzirErroAuth(${JSON.stringify({ message: m, code, status })})`);
  assert.strictEqual(t("INVALID_EMAIL_OR_PASSWORD", "Invalid email or password"), "E-mail ou senha incorretos.");
  assert.strictEqual(t("EMAIL_NOT_VERIFIED"), "Confirme seu e-mail antes de entrar.");
  assert.match(t("USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"), /Já existe uma conta/);
  assert.match(t("PASSWORD_TOO_SHORT"), /ao menos 8/);
  assert.match(t("INVALID_OTP"), /Código incorreto/);
  assert.match(t("OTP_EXPIRED"), /expirou/);
  assert.match(t("", "Too many requests", 429), /Aguarde/);
  assert.match(t("", "Failed to fetch"), /Sem conexão/);
  assert.doesNotMatch(t("", "qualquer coisa desconhecida"), /qualquer/);
});

test("login com senha errada mostra 'E-mail ou senha incorretos'", async () => {
  const app = carregarApp({ erroLogin: "INVALID_EMAIL_OR_PASSWORD" });
  preencher(app, { authEmail: "ana@exemplo.com", authPassword: "errada12" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.strictEqual($(app, "authMsg").textContent, "E-mail ou senha incorretos.");
});

test("login com e-mail correto usa o cookie do Neon Auth e entra na conta", async () => {
  const app = carregarApp();
  preencher(app, { authEmail: "ana@exemplo.com", authPassword: "segredo12" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar(15);
  assert.strictEqual(chamada(app, "signIn").credenciais, "include");
  assert.strictEqual(chamada(app, "signIn").endereco, "https://lexunum.vercel.app/api/auth/sign-in/email", "login pelo proxy no domínio do site");
  assert.strictEqual(app.w.eval("state.usuario.email"), "ana@exemplo.com");
  assert.strictEqual($(app, "authToggle").textContent, "ana");
});

test("e-mail não confirmado pede o código e permite reenviar", async () => {
  const app = carregarApp({ erroLogin: "EMAIL_NOT_VERIFIED" });
  preencher(app, { authEmail: "ana@exemplo.com", authPassword: "segredo12" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.strictEqual($(app, "authTitulo").textContent, "Confirmar e-mail");
  assert.match($(app, "authMsg").textContent, /Confirme seu e-mail antes de entrar/);
  assert.strictEqual($(app, "authCodigo").hidden, false);
  clicar(app.w, app.doc.querySelector('[data-auth-modo="reenviar"]'));
  await estabilizar();
  const c = chamada(app, "reenviar");
  assert.strictEqual(c.email, "ana@exemplo.com");
  assert.strictEqual(c.type, "email-verification");
});

test("cadastro pede o código do e-mail; código errado avisa; código certo entra", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="cadastrar"]'));
  assert.strictEqual($(app, "authTitulo").textContent, "Criar conta");
  preencher(app, { authEmail: "novo@exemplo.com", authPassword: "segredo12", authPassword2: "segredo12" });
  $(app, "authTermos").checked = true;
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.strictEqual(chamada(app, "signUp").email, "novo@exemplo.com");
  assert.match($(app, "authMsg").textContent, /Confirme seu e-mail para entrar/);
  assert.strictEqual(app.w.eval("state.usuario"), null);
  preencher(app, { authCodigo: "123" });
  clicar(app.w, $(app, "authAcao"));
  assert.match($(app, "authMsg").textContent, /código de 6 dígitos/);
  preencher(app, { authCodigo: "999999" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.match($(app, "authMsg").textContent, /Código incorreto/);
  preencher(app, { authCodigo: "123456" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar(15);
  assert.strictEqual(app.w.eval("state.usuario.id"), "u-novo");
});

test("cadastro valida senhas iguais, tamanho mínimo e e-mail", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="cadastrar"]'));
  preencher(app, { authEmail: "novo@exemplo.com", authPassword: "segredo12", authPassword2: "outra1234" });
  clicar(app.w, $(app, "authAcao"));
  assert.strictEqual($(app, "authMsg").textContent, "As senhas não conferem.");
  preencher(app, { authPassword: "curta1", authPassword2: "curta1" });
  clicar(app.w, $(app, "authAcao"));
  assert.match($(app, "authMsg").textContent, /ao menos 8/);
  preencher(app, { authEmail: "invalido" });
  clicar(app.w, $(app, "authAcao"));
  assert.strictEqual($(app, "authMsg").textContent, "Informe um e-mail válido.");
});

test("esqueci minha senha: envia o código e redefine com código e nova senha", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="esqueci"]'));
  assert.ok($(app, "authPassword").hidden);
  preencher(app, { authEmail: "ana@exemplo.com" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.strictEqual(chamada(app, "esqueci").email, "ana@exemplo.com");
  assert.strictEqual($(app, "authTitulo").textContent, "Definir nova senha");
  assert.match($(app, "authMsg").textContent, /código para criar uma nova senha/);
  preencher(app, { authCodigo: "123456", authPassword: "novaSenha1", authPassword2: "novaSenha1" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  const r = chamada(app, "redefinir");
  assert.deepStrictEqual([r.email, r.otp, r.password], ["ana@exemplo.com", "123456", "novaSenha1"]);
  assert.match($(app, "authMsg").textContent, /Senha alterada/);
  assert.strictEqual($(app, "authTitulo").textContent, "Entrar");
});

test("Continuar com Google pede o endereço do Google ao Neon Auth com retorno ao site", async () => {
  const app = carregarApp();
  clicar(app.w, $(app, "authGoogle"));
  await estabilizar();
  const c = chamada(app, "oauth");
  assert.strictEqual(c.provider, "google");
  assert.ok(c.callbackURL.startsWith("https://lexunum.vercel.app"));
});

test("volta do Google (verificador na URL) entra na conta e limpa a URL", async () => {
  const app = carregarApp({ url: "https://lexunum.vercel.app/?neon_auth_session_verifier=abc", usuarioGoogle: { id: "g1", email: "ana@gmail.com", name: "Ana" } });
  await estabilizar(15);
  assert.strictEqual(chamada(app, "sessao").verificador, "abc");
  assert.strictEqual(app.w.eval("state.usuario.id"), "g1");
  assert.strictEqual($(app, "authToggle").textContent, "ana");
  assert.doesNotMatch(app.w.location.href, /verifier/);
});

test("sessão aberta envia o token do aluno às funções /api", async () => {
  const app = carregarApp({ usuario: { id: "u1", email: "a@b.com", user_metadata: { termos_aceitos_em: "x" } }, funcoes: { "mp-cancelar": async () => ({ data: { ok: true }, error: null }) } });
  await estabilizar(15);
  await app.w.eval('chamarApi("mp-cancelar", {})');
  const c = app.supa.chamadas.find((x) => x.funcao === "mp-cancelar");
  assert.match(c.autorizacao, /^Bearer \S+\.\S+\./);
});

test("erro devolvido na URL (link expirado) aparece em português", async () => {
  const app = carregarApp({ url: "https://lexunum.vercel.app/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired" });
  await estabilizar();
  assert.match($(app, "authMsg").textContent, /expirou/);
});
