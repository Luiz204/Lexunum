// 1.3 — Conta: cadastro com confirmação, esqueci a senha, Google e mensagens em português.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
function preencher(app, campos) { for (const [id, v] of Object.entries(campos)) $(app, id).value = v; }

test("erros do Supabase viram mensagens claras em português", () => {
  const app = carregarApp();
  const t = (m, code) => app.w.eval(`traduzirErroAuth(${JSON.stringify({ message: m, code })})`);
  assert.strictEqual(t("Invalid login credentials"), "E-mail ou senha incorretos.");
  assert.strictEqual(t("Email not confirmed"), "Confirme seu e-mail antes de entrar.");
  assert.match(t("User already registered"), /Já existe uma conta/);
  assert.match(t("Password should be at least 6 characters."), /ao menos 6/);
  assert.match(t("For security purposes, you can only request this after 30 seconds", "over_email_send_rate_limit"), /Aguarde/);
  assert.match(t("Failed to fetch"), /Sem conexão/);
  assert.match(t("Email link is invalid or has expired"), /expirou/);
  assert.doesNotMatch(t("qualquer coisa desconhecida"), /qualquer/);
});

test("login com senha errada mostra 'E-mail ou senha incorretos'", async () => {
  const app = carregarApp({ erroLogin: "Invalid login credentials" });
  preencher(app, { authEmail: "ana@exemplo.com", authPassword: "errada1" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.strictEqual($(app, "authMsg").textContent, "E-mail ou senha incorretos.");
});

test("e-mail não confirmado oferece reenviar o link", async () => {
  const app = carregarApp({ erroLogin: "Email not confirmed" });
  preencher(app, { authEmail: "ana@exemplo.com", authPassword: "123456" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.match($(app, "authMsg").textContent, /Confirme seu e-mail antes de entrar/);
  clicar(app.w, $(app, "authReenviar"));
  await estabilizar();
  assert.ok(app.supa.chamadas.some((c) => c.auth === "resend" && c.email === "ana@exemplo.com"));
});

test("cadastro pede confirmação de e-mail e não entra direto", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="cadastrar"]'));
  assert.strictEqual($(app, "authTitulo").textContent, "Criar conta");
  preencher(app, { authEmail: "novo@exemplo.com", authPassword: "segredo1", authPassword2: "segredo1" });
  const termo = $(app, "authTermos"); if (termo) termo.checked = true;
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  const c = app.supa.chamadas.find((x) => x.auth === "signUp");
  assert.ok(c, "signUp chamado");
  assert.ok(c.options.emailRedirectTo.startsWith("https://lexunum.vercel.app"));
  assert.match($(app, "authMsg").textContent, /Confirme seu e-mail para entrar/);
  assert.strictEqual(app.w.eval("state.usuario"), null);
});

test("cadastro valida senhas iguais e e-mail", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="cadastrar"]'));
  preencher(app, { authEmail: "novo@exemplo.com", authPassword: "segredo1", authPassword2: "outra123" });
  clicar(app.w, $(app, "authAcao"));
  assert.strictEqual($(app, "authMsg").textContent, "As senhas não conferem.");
  preencher(app, { authEmail: "invalido" });
  clicar(app.w, $(app, "authAcao"));
  assert.strictEqual($(app, "authMsg").textContent, "Informe um e-mail válido.");
});

test("esqueci minha senha envia o link de redefinição do Supabase", async () => {
  const app = carregarApp();
  clicar(app.w, app.doc.querySelector('[data-auth-modo="esqueci"]'));
  assert.ok($(app, "authPassword").hidden);
  preencher(app, { authEmail: "ana@exemplo.com" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  const c = app.supa.chamadas.find((x) => x.auth === "reset");
  assert.strictEqual(c.email, "ana@exemplo.com");
  assert.ok(c.op.redirectTo.startsWith("https://lexunum.vercel.app"));
  assert.match($(app, "authMsg").textContent, /link para criar uma nova senha/);
});

test("retorno do e-mail de redefinição abre 'Definir nova senha' e salva", async () => {
  const app = carregarApp({ usuario: { id: "u1", email: "ana@exemplo.com" } });
  await estabilizar();
  app.supa.auth._disparar("PASSWORD_RECOVERY", { user: { id: "u1", email: "ana@exemplo.com" } });
  assert.strictEqual($(app, "authTitulo").textContent, "Definir nova senha");
  assert.ok($(app, "authPanel").classList.contains("open"));
  preencher(app, { authPassword: "novaSenha1", authPassword2: "novaSenha1" });
  clicar(app.w, $(app, "authAcao"));
  await estabilizar();
  assert.ok(app.supa.chamadas.some((x) => x.auth === "updateUser" && x.password === "novaSenha1"));
  assert.match($(app, "authMsg").textContent, /Senha alterada/);
});

test("Continuar com Google chama signInWithOAuth com retorno ao site", async () => {
  const app = carregarApp();
  clicar(app.w, $(app, "authGoogle"));
  await estabilizar();
  const c = app.supa.chamadas.find((x) => x.auth === "oauth");
  assert.strictEqual(c.provider, "google");
  assert.ok(c.options.redirectTo.startsWith("https://lexunum.vercel.app"));
});

test("login via Google (SIGNED_IN) entra na conta", async () => {
  const app = carregarApp();
  await estabilizar();
  app.supa.auth._disparar("SIGNED_IN", { user: { id: "g1", email: "ana@gmail.com" } });
  await estabilizar();
  assert.strictEqual(app.w.eval("state.usuario.id"), "g1");
  assert.strictEqual($(app, "authToggle").textContent, "ana");
});

test("erro devolvido na URL (link expirado) aparece em português", async () => {
  const app = carregarApp({ url: "https://lexunum.vercel.app/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired" });
  await estabilizar();
  assert.match($(app, "authMsg").textContent, /expirou/);
});
