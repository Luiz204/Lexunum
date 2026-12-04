# Planos e pagamentos (Mercado Pago + Supabase)

O site, as tabelas e as funções de pagamento estão prontos no repositório. Para ligar tudo, você
precisa: (1) aplicar as migrações no Supabase, (2) publicar o conteúdo pago, (3) criar a aplicação
no Mercado Pago, (4) configurar os segredos e publicar as funções e (5) testar no sandbox.

Todos os comandos abaixo são para o **cmd do Windows**, dentro da pasta do projeto
(`cd C:\Users\Usuário\Lexunum`). Eles usam `npx`, que já vem com o Node.js.

## Como funciona

| Preço | Como é cobrado | Meios |
|---|---|---|
| Estudante mensal (R$ 19,90) | Assinatura recorrente (renova todo mês) | Cartão |
| OAB mensal (R$ 39,90) | Assinatura recorrente, com 7 dias grátis na primeira vez | Cartão |
| Estudante anual (R$ 149) | Pagamento único, vale 12 meses | Pix ou cartão |
| OAB semestral (R$ 119) | Pagamento único, vale 6 meses | Pix ou cartão |

> **Preços a confirmar.** Os valores ficam em dois lugares que precisam bater (há um teste que confere):
> `PLANOS` no `index.html` e `PRECOS` em `supabase/functions/_shared/assinatura.js`.
> Quando confirmar, troque `PRECOS_A_CONFIRMAR = true` para `false` no `index.html`.

- `mp-assinar` cria o checkout e devolve o link do Mercado Pago.
- `mp-webhook` recebe as notificações, **valida a assinatura secreta (x-signature)**, consulta o
  pagamento na API oficial e atualiza a tabela `assinaturas`. Reenvios não duplicam nada.
- `mp-cancelar` cancela: até 7 dias depois do primeiro pagamento, estorna e encerra o acesso na hora
  (direito de arrependimento, CDC art. 49). Depois disso, para a renovação e o acesso vai até o fim
  do período pago.
- O acesso ao conteúdo pago é decidido no banco: a função `plano_usuario()` lê `assinaturas` e as
  regras de acesso (RLS) das tabelas `questoes` e `doutrinas` só liberam o conteúdo pago para quem
  tem plano vigente. Os limites do plano gratuito são contados pela função `consumir_cota`.

## 1. Aplicar as migrações

```
npx supabase login
npx supabase link --project-ref xqlloqquxwyrrkeduzkx
npx supabase db push
```

Se o `db push` reclamar do histórico de migrações (as tabelas antigas foram criadas pelo painel),
abra **SQL Editor** no Supabase e rode, nesta ordem, o conteúdo de cada arquivo de
`supabase\migrations\` (são seguros para rodar de novo).

## 2. Publicar o conteúdo pago

```
python scripts\questoes\build.py
python scripts\doutrinas\build.py
python scripts\pecas\build.py
set SUPABASE_URL=https://xqlloqquxwyrrkeduzkx.supabase.co
set SUPABASE_SERVICE_ROLE_KEY=cole-aqui-a-chave-service_role
python scripts\publicar_supabase.py
```

A chave `service_role` fica em **Project Settings → API Keys**. Ela ignora as regras de acesso: nunca
a coloque no `index.html` nem no Git. Alternativa sem a chave: `python scripts\publicar_supabase.py --sql conteudo.sql`
e cole o arquivo gerado no SQL Editor.

Sempre que editar questões ou doutrinas, rode o build e publique de novo.

## 3. Criar a aplicação no Mercado Pago

1. Entre em https://www.mercadopago.com.br/developers/panel/app e clique em **Criar aplicação**
   (tipo: pagamentos on-line; produto: assinaturas e Checkout Pro).
2. Em **Credenciais de teste**, copie o **Access Token** (começa com `TEST-`).
3. Em **Contas de teste**, crie duas contas: um **vendedor** e um **comprador**. Guarde o e-mail e a
   senha do comprador.
4. Em **Webhooks → Configurar notificações**:
   - URL de produção e de teste: `https://xqlloqquxwyrrkeduzkx.supabase.co/functions/v1/mp-webhook`
   - Eventos: **Pagamentos**, **Planos e assinaturas** (assinaturas e pagamentos de assinaturas).
   - Salve e copie a **Assinatura secreta** (chave do webhook).

## 4. Segredos e publicação das funções

```
npx supabase secrets set MP_ACCESS_TOKEN=TEST-cole-o-token-de-teste
npx supabase secrets set MP_WEBHOOK_SECRET=cole-a-assinatura-secreta
npx supabase secrets set SITE_URL=https://lexunum.vercel.app
npx supabase functions deploy mp-assinar
npx supabase functions deploy mp-cancelar
npx supabase functions deploy mp-webhook --no-verify-jwt
```

`SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` já existem nas funções automaticamente.
O `--no-verify-jwt` no webhook é necessário porque quem chama é o Mercado Pago; a segurança vem da
assinatura secreta, que a função confere em toda notificação.

## 5. Teste de ponta a ponta no sandbox

No sandbox, quem paga precisa ser a **conta de teste compradora**. Por isso, crie no Lex Unum uma
conta com o **mesmo e-mail** do comprador de teste.

1. **Assinar.** Entre no site com essa conta → **Planos** → **Assinar · R$ 19,90/mês**. No Mercado
   Pago, entre como comprador de teste e pague com um cartão de teste (ex.: Mastercard
   `5031 4332 1540 6351`, CVV `123`, validade `11/30`, nome do titular `APRO`).
2. **Liberar o acesso.** Você volta ao site em **Minha assinatura**, que mostra "Confirmando..." e,
   em seguida, **Ativa**. Confira: o rodapé mostra "Plano Estudante"; o Banco de questões não mostra
   mais o aviso de amostra; no Supabase, **Table Editor → assinaturas** tem a linha com `status = ativa`.
   Em **Edge Functions → mp-webhook → Logs** aparecem as notificações recebidas.
3. **Cancelar (arrependimento).** Em **Minha assinatura → Cancelar assinatura** (clique duas vezes
   para confirmar). Como está dentro de 7 dias, o pagamento é estornado e o plano volta a ser gratuito
   na hora.
4. **Cancelar fora do prazo e perder o acesso no fim do período.** Assine de novo. No SQL Editor,
   simule que o pagamento foi há 10 dias:
   ```sql
   update assinaturas set primeiro_pagamento_em = now() - interval '10 days' where user_id = (select id from auth.users where email = 'EMAIL-DO-COMPRADOR');
   ```
   Cancele no site: a situação fica **Cancelada — acesso até (data)** e o conteúdo pago continua
   liberado. Para simular o fim do período:
   ```sql
   update assinaturas set periodo_fim = now() - interval '1 minute' where user_id = (select id from auth.users where email = 'EMAIL-DO-COMPRADOR');
   ```
   Recarregue o site: o plano volta a **gratuito** e as questões pagas deixam de ser entregues pelo
   banco (a regra é aplicada no Supabase, não só na tela).
5. **Teste grátis do OAB e Pix.** Repita com **Experimentar 7 dias grátis** (situação "Em teste
   grátis") e com o plano semestral (Checkout Pro, Pix ou cartão).

## 6. Ir para produção

1. No Mercado Pago, ative as **Credenciais de produção** (pede dados da empresa).
2. `npx supabase secrets set MP_ACCESS_TOKEN=APP_USR-token-de-producao`
3. Confira se a URL de produção do webhook é a mesma e se a assinatura secreta não mudou.
4. Faça uma compra real de valor baixo e estorne pelo próprio site (arrependimento).
