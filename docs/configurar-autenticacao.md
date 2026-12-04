# Configurar a autenticação (Supabase Auth + Google)

O código do site já está pronto para: confirmação de e-mail no cadastro, "Esqueci minha senha",
login com Google e mensagens de erro em português. Faltam só as configurações abaixo, que ficam
no painel do Supabase e no Google Cloud (não dá para fazer pelo código).

Projeto Supabase: `xqlloqquxwyrrkeduzkx` — https://supabase.com/dashboard/project/xqlloqquxwyrrkeduzkx

## 1. URLs do site (obrigatório)

Supabase → **Authentication → URL Configuration**

- **Site URL:** `https://lexunum.vercel.app`
- **Redirect URLs** (adicione as duas):
  - `https://lexunum.vercel.app/**`
  - `http://localhost:3000/**` (só se for testar localmente)

Sem isso, os links de confirmação e de redefinição de senha voltam para o endereço errado.

## 2. Confirmação de e-mail (obrigatório)

Supabase → **Authentication → Sign In / Providers → Email**

- Ative **Confirm email**.
- Mínimo de senha: 6 caracteres (o site valida o mesmo valor).

Supabase → **Authentication → Emails → Templates**: traduza os modelos. Sugestões:

| Modelo | Assunto | Corpo (mantenha o `{{ .ConfirmationURL }}`) |
|---|---|---|
| Confirm signup | Confirme seu cadastro no Lex Unum | `<p>Olá! Clique para confirmar seu e-mail e começar a estudar:</p><p><a href="{{ .ConfirmationURL }}">Confirmar meu e-mail</a></p>` |
| Reset password | Redefinição de senha do Lex Unum | `<p>Recebemos um pedido para trocar sua senha. Se foi você, clique abaixo:</p><p><a href="{{ .ConfirmationURL }}">Criar nova senha</a></p><p>Se não foi você, ignore este e-mail.</p>` |

O servidor de e-mail padrão do Supabase tem limite baixo (poucos e-mails por hora). Antes de
lançar, configure um SMTP próprio em **Authentication → Emails → SMTP Settings** (por exemplo
Resend, Amazon SES ou Brevo).

## 3. Login com Google — passo a passo [DECISÃO do dono]

### 3.1 No Google Cloud

1. Acesse https://console.cloud.google.com/ e crie um projeto (ex.: "Lex Unum").
2. **APIs e serviços → Tela de consentimento OAuth**:
   - Tipo de usuário: **Externo**.
   - Nome do app: `Lex Unum`; e-mail de suporte: o seu.
   - Domínios autorizados: `vercel.app` e `supabase.co` (e o seu domínio próprio, se tiver).
   - Links: página inicial `https://lexunum.vercel.app`, política de privacidade
     `https://lexunum.vercel.app/privacidade.html`, termos `https://lexunum.vercel.app/termos.html`.
   - Escopos: só `email`, `profile` e `openid` (não precisam de verificação do Google).
   - Publique o app (**Publicar aplicativo**) para sair do modo de teste.
3. **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**.
   - Origens JavaScript autorizadas: `https://lexunum.vercel.app`
   - URIs de redirecionamento autorizados:
     `https://xqlloqquxwyrrkeduzkx.supabase.co/auth/v1/callback`
4. Copie o **ID do cliente** e a **Chave secreta do cliente**.

### 3.2 No Supabase

Supabase → **Authentication → Sign In / Providers → Google**

- Ative o Google.
- Cole o **Client ID** e o **Client Secret**. A chave secreta fica só no Supabase: **nunca** no `index.html`.
- Salve.

### 3.3 Testar

1. Abra https://lexunum.vercel.app, clique em **Entrar → Continuar com Google**.
2. Escolha a conta; você volta ao site já conectado (o nome aparece no canto superior direito).
3. No Supabase → **Authentication → Users** o usuário aparece com o provedor `google`.

Enquanto o Google não estiver configurado, o botão mostra a mensagem
"O login com Google ainda não está disponível. Use e-mail e senha."

## 4. Conferência rápida

- [ ] Site URL e Redirect URLs configurados
- [ ] Confirm email ativado e modelos traduzidos
- [ ] SMTP próprio configurado
- [ ] Google: credencial criada, provedor ativado no Supabase, login testado
