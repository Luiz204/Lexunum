# Neon e Vercel: banco, login e funções do servidor

O Lex Unum usa um único projeto no Neon (`lex-unum`, região São Paulo) para tudo: acervo de leis e
jurisprudência, login (Neon Auth), dados de cada aluno, conteúdo pago e assinaturas. As funções do
servidor (pagamento, correção por IA, assistente de peças e o proxy do login) rodam na Vercel, em `/api`.

> O endereço do Supabase que existia no código da primeira versão (`xqlloqquxwyrrkeduzkx.supabase.co`)
> não tem projeto ativo. Por isso nada de login, progresso ou pagamento funcionava antes desta migração.

## Como as peças se ligam

```
navegador ──► /api/auth/...  (Vercel, proxy) ──► Neon Auth      login, cadastro, código por e-mail, Google
         ──► Data API do Neon (token do login) ─► tabelas com RLS   progresso, caderno, plano, conteúdo pago
         ──► /api/mp-*, /api/corrigir-peca, /api/peca-assistant (Vercel) ─► Neon (papel lexunum_servidor),
                                                                        Mercado Pago, Anthropic
```

- O login passa por `/api/auth` para o cookie de sessão ser do próprio site. Se o site falasse direto
  com o domínio do Neon, o cookie seria "de terceiros", e o Safari (iPhone) o bloqueia.
- Depois do login, o site pede um token curto (15 min) e o envia em cada consulta. As regras de
  acesso (RLS) no banco usam `auth.uid()` desse token: cada aluno só vê as próprias linhas, e o
  conteúdo pago só sai para quem tem plano vigente.
- As funções da Vercel conferem o token com a chave pública do Neon Auth e usam o papel
  `lexunum_servidor` do banco, que não é administrador.

## O que já está feito (6/12/2026)

- [x] Tabelas, funções de plano e cota e regras de acesso: `neon/migrations/0001` e `0002`, aplicadas no
      branch principal.
- [x] Papel `lexunum_servidor` criado (leitura e escrita no schema `public`, com política própria).
- [x] Conteúdo pago publicado: 455 questões, 94 tópicos de doutrina, 29 enunciados e 29 espelhos.
- [x] Neon Auth: `https://lexunum.vercel.app` como domínio autorizado; confirmação de e-mail obrigatória,
      por código de 6 dígitos.
- [x] Vercel: variáveis `DATABASE_URL` (papel `lexunum_servidor`, marcada como sensível), `SITE_URL` e
      `NEON_AUTH_BASE_URL`.
- [x] Testes contra o banco real: aluno A não vê nem grava dados do aluno B; sem login só saem as 40
      questões e os 20 tópicos grátis; com plano OAB saem as 455 questões e os enunciados; o espelho
      nunca sai; a correção e as cotas gravam certo.

## O que falta (você)

1. **Chaves dos serviços na Vercel** (Project → Settings → Environment Variables, Production e Preview):
   - `ANTHROPIC_API_KEY` — correção por IA e assistente de peças (`docs/configurar-correcao-ia.md`).
   - `MP_ACCESS_TOKEN` e `MP_WEBHOOK_SECRET` — Mercado Pago (`docs/configurar-pagamentos.md`).
   Depois de criar ou mudar variáveis, faça um novo deploy (Deployments → ⋯ → Redeploy).
2. **E-mails do login** — hoje saem do remetente padrão do Neon (`auth@mail.myneon.app`, "Neon Auth").
   Antes de lançar, configure um remetente próprio: `docs/configurar-autenticacao.md`.
3. **Google com credencial própria** — hoje o Neon usa uma credencial compartilhada (na tela do Google
   aparece o nome do Neon). Veja `docs/configurar-autenticacao.md`.
4. **Testar no celular** depois do deploy: criar conta, receber o código, entrar, sair, entrar com Google
   (inclusive no Safari do iPhone).

## Publicar conteúdo de novo (cmd do Windows)

Depois de editar questões, doutrinas ou a prática e rodar os `build.py`:

```
set NEON_SERVIDOR_URL=cole-aqui-a-connection-string-do-papel-lexunum_servidor
python scripts\publicar_neon.py
```

A connection string fica em Neon → projeto `lex-unum` → **Connect** → escolha o papel
`lexunum_servidor`. Não a coloque no `index.html` nem no Git. Sem ela, gere um SQL e cole no
**SQL Editor** do Neon: `python scripts\publicar_conteudo.py --sql conteudo.sql`.

## Mudar o banco

As migrações ficam em `neon/migrations/` e podem ser rodadas de novo sem estragar nada. Para aplicar uma
nova, abra Neon → **SQL Editor** (branch `main`, banco `neondb`), cole o arquivo e execute.

## Rodar o site com as funções no seu computador

`python -m http.server` serve só os arquivos: o login e as funções `/api` não funcionam assim. Para
testar tudo, use a CLI da Vercel:

```
npm install
npx vercel link
npx vercel env pull .env.local
npx vercel dev
```

e abra http://localhost:3000. O Neon Auth aceita `localhost` para testes.

## Trocar a senha do papel do servidor

Neon → **Roles** → `lexunum_servidor` → **Reset password**. Copie a nova connection string e atualize
`DATABASE_URL` na Vercel (e faça um novo deploy).
