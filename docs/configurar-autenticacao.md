# Login (Neon Auth)

O site já faz: cadastro com confirmação de e-mail por **código de 6 dígitos**, "Esqueci minha senha"
(código por e-mail + nova senha), login com Google e mensagens de erro em português. Senha mínima: 8
caracteres. As contas ficam no Neon (tabela `neon_auth.user`).

Painel: https://console.neon.tech → projeto `lex-unum` → **Auth**.

## Já configurado

- **Domínios autorizados:** `https://lexunum.vercel.app` (e `localhost` para testes). Se você passar a
  usar um domínio próprio (ex.: `lexunum.com.br`), adicione-o em **Auth**, na seção de domínios autorizados (trusted domains),
  senão o login responde "O login não está liberado neste endereço do site".
- **E-mail e senha:** cadastro aberto; **verificação de e-mail obrigatória** por código (OTP); entrada
  automática depois de confirmar.

## 1. Remetente dos e-mails (antes de lançar)

Hoje os códigos saem de `auth@mail.myneon.app`, com o nome "Neon Auth". Para sair com o nome e o
domínio do Lex Unum:

1. Crie uma conta num serviço de e-mail transacional com SMTP (por exemplo Resend, Brevo ou Amazon SES)
   e verifique o seu domínio lá.
2. Neon → **Auth**, na seção de e-mail (provedor SMTP próprio): servidor, porta, usuário, senha,
   remetente (ex.: `nao-responda@seudominio.com.br`) e nome (`Lex Unum`).
3. Envie um e-mail de teste pelo próprio painel e confira se o código chega (inclusive na caixa de spam).
4. Se o painel permitir editar os modelos, deixe-os em português (ex.: assunto "Seu código do Lex Unum").

## 2. Google com credencial própria

Hoje o botão "Continuar com Google" usa uma credencial compartilhada do Neon (funciona, mas a tela do
Google mostra o Neon). Para mostrar "Lex Unum":

1. Google Cloud → https://console.cloud.google.com/ → crie um projeto ("Lex Unum").
2. **APIs e serviços → Tela de consentimento OAuth**: tipo **Externo**; nome `Lex Unum`; e-mail de
   suporte; links `https://lexunum.vercel.app`, `https://lexunum.vercel.app/privacidade.html` e
   `https://lexunum.vercel.app/termos.html`; escopos `email`, `profile`, `openid`; publique o app.
3. **Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web**:
   - URI de redirecionamento autorizado: copie o que o Neon mostra em **Auth**, na configuração do provedor
     Google (fica no domínio `...neonauth...neon.tech`).
4. No Neon, troque o Google de "shared" para as suas credenciais (Client ID e Client Secret). O segredo
   fica só no Neon: nunca no `index.html`.

## 3. Testar (depois do deploy)

1. https://lexunum.vercel.app → **Entrar → Não tem conta? Criar conta** → aceite os termos → **Criar conta**.
2. Chega um código por e-mail; digite-o. Você entra na conta (o nome aparece no canto superior direito).
3. **Sair** e **Entrar** de novo com a senha. Recarregue a página: continua conectado.
4. **Esqueci minha senha**: chega um código; digite-o com a nova senha; entre com ela.
5. **Continuar com Google**: escolha a conta e volte ao site já conectado.
6. Repita no Safari do iPhone.
7. Neon → **Auth → Users**: as contas aparecem lá.

## Como funciona no código

- `index.html` (bloco "Conta (Neon Auth)") chama `/api/auth/<rota>`; `api/_lib/proxy-auth.mjs` repassa
  para o Neon Auth só as rotas usadas pelo site e devolve o cookie de sessão como cookie do próprio site.
- O site pega o token (JWT de 15 min) em `get-session` e o usa na Data API e nas funções `/api`.
- Na volta do Google, a URL traz `neon_auth_session_verifier`; o site troca esse verificador pela
  sessão e limpa a URL.
- O aceite dos termos marcado no cadastro é gravado na tabela `perfis` no primeiro login. Contas sem
  aceite registrado (ex.: criadas pelo Google na tela de entrar) veem o pedido de aceite.

## Conferência rápida

- [ ] Remetente próprio configurado e código chegando
- [ ] Google com credencial própria (opcional, recomendado)
- [ ] Cadastro, login, recuperação de senha e Google testados no computador e no iPhone
