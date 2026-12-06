# Planos e pagamentos (Mercado Pago + Neon + Vercel)

O site, as tabelas (no Neon) e as funções de pagamento (na Vercel, em `/api`) estão prontos e são
publicados junto com o site. As tabelas e o conteúdo pago já estão no Neon (`docs/configurar-neon.md`).
Falta: (1) criar a aplicação no Mercado Pago, (2) colocar os segredos na Vercel e (3) testar no sandbox.

> **Vendas fechadas por enquanto.** No `index.html`, `VENDAS_ABERTAS = false` esconde todos os botões de
> assinar e mostra "Assinaturas em breve" (decisão de 6/12/2026, até sair o CNPJ da empresa). Depois de
> concluir os passos abaixo e testar no sandbox, troque para `true`, rode `npm test` e publique.

## Como funciona

| Preço | Como é cobrado | Meios |
|---|---|---|
| Estudante mensal (R$ 19,90) | Assinatura recorrente (renova todo mês) | Cartão |
| OAB mensal (R$ 39,90) | Assinatura recorrente, com 7 dias grátis na primeira vez | Cartão |
| Estudante anual (R$ 149) | Pagamento único, vale 12 meses | Pix ou cartão |
| OAB semestral (R$ 119) | Pagamento único, vale 6 meses | Pix ou cartão |

> **Preços a confirmar.** Os valores ficam em dois lugares que precisam bater (há um teste que confere):
> `PLANOS` no `index.html` e `PRECOS` em `api/_lib/assinatura.mjs`.
> Quando confirmar, troque `PRECOS_A_CONFIRMAR = true` para `false` no `index.html`.

- `/api/mp-assinar` cria o checkout e devolve o link do Mercado Pago.
- `/api/mp-webhook` recebe as notificações, **valida a assinatura secreta (x-signature)**, consulta o
  pagamento na API oficial e atualiza a tabela `assinaturas`. Reenvios não duplicam nada.
- `/api/mp-cancelar` cancela: até 7 dias depois do primeiro pagamento, estorna e encerra o acesso na hora
  (direito de arrependimento, CDC art. 49). Depois disso, para a renovação e o acesso vai até o fim
  do período pago.
- O acesso ao conteúdo pago é decidido no banco: a função `plano_usuario()` lê `assinaturas` e as
  regras de acesso (RLS) das tabelas `questoes` e `doutrinas` só liberam o conteúdo pago para quem
  tem plano vigente. Os limites do plano gratuito são contados pela função `consumir_cota`.

## 1. Criar a aplicação no Mercado Pago

1. Entre em https://www.mercadopago.com.br/developers/panel/app e clique em **Criar aplicação**
   (tipo: pagamentos on-line; produto: assinaturas e Checkout Pro).
2. Em **Credenciais de teste**, copie o **Access Token** (começa com `TEST-`).
3. Em **Contas de teste**, crie duas contas: um **vendedor** e um **comprador**. Guarde o e-mail e a
   senha do comprador.
4. Em **Webhooks → Configurar notificações**:
   - URL de produção e de teste: `https://lexunum.vercel.app/api/mp-webhook`
   - Eventos: **Pagamentos**, **Planos e assinaturas** (assinaturas e pagamentos de assinaturas).
   - Salve e copie a **Assinatura secreta** (chave do webhook).

## 2. Segredos na Vercel

Vercel → projeto `lexunum` → **Settings → Environment Variables** (marque Production e Preview):

| Nome | Valor |
|---|---|
| `MP_ACCESS_TOKEN` | o Access Token de teste (`TEST-...`) |
| `MP_WEBHOOK_SECRET` | a assinatura secreta do webhook |

`DATABASE_URL`, `SITE_URL` e `NEON_AUTH_BASE_URL` já estão lá. Depois de salvar, faça um novo deploy
(**Deployments → ⋯ → Redeploy**). Os segredos ficam só na Vercel: nunca no `index.html`. O webhook não
usa login: a segurança vem da assinatura secreta, que a função confere em toda notificação.

## 3. Teste de ponta a ponta no sandbox

No sandbox, quem paga precisa ser a **conta de teste compradora**. Por isso, crie no Lex Unum uma
conta com o **mesmo e-mail** do comprador de teste.

1. **Assinar.** Entre no site com essa conta → **Planos** → **Assinar · R$ 19,90/mês**. No Mercado
   Pago, entre como comprador de teste e pague com um cartão de teste (ex.: Mastercard
   `5031 4332 1540 6351`, CVV `123`, validade `11/30`, nome do titular `APRO`).
2. **Liberar o acesso.** Você volta ao site em **Minha assinatura**, que mostra "Confirmando..." e,
   em seguida, **Ativa**. Confira: o rodapé mostra "Plano Estudante"; o Banco de questões não mostra
   mais o aviso de amostra; no Neon, **Tables → assinaturas** tem a linha com `status = ativa`.
   Na Vercel, **Logs** (filtro `/api/mp-webhook`) mostra as notificações recebidas.
3. **Cancelar (arrependimento).** Em **Minha assinatura → Cancelar assinatura** (clique duas vezes
   para confirmar). Como está dentro de 7 dias, o pagamento é estornado e o plano volta a ser gratuito
   na hora.
4. **Cancelar fora do prazo e perder o acesso no fim do período.** Assine de novo. No SQL Editor do Neon,
   simule que o pagamento foi há 10 dias:
   ```sql
   update assinaturas set primeiro_pagamento_em = now() - interval '10 days' where user_id = (select id from neon_auth."user" where email = 'EMAIL-DO-COMPRADOR');
   ```
   Cancele no site: a situação fica **Cancelada — acesso até (data)** e o conteúdo pago continua
   liberado. Para simular o fim do período:
   ```sql
   update assinaturas set periodo_fim = now() - interval '1 minute' where user_id = (select id from neon_auth."user" where email = 'EMAIL-DO-COMPRADOR');
   ```
   Recarregue o site: o plano volta a **gratuito** e as questões pagas deixam de ser entregues pelo
   banco (a regra é aplicada no banco, não só na tela).
5. **Teste grátis do OAB e Pix.** Repita com **Experimentar 7 dias grátis** (situação "Em teste
   grátis") e com o plano semestral (Checkout Pro, Pix ou cartão).

## 4. Ir para produção

1. No Mercado Pago, ative as **Credenciais de produção** (pede dados da empresa).
2. Na Vercel, troque `MP_ACCESS_TOKEN` pelo token de produção (`APP_USR-...`) e faça um novo deploy.
3. Confira se a URL de produção do webhook é a mesma e se a assinatura secreta não mudou.
4. Faça uma compra real de valor baixo e estorne pelo próprio site (arrependimento).
