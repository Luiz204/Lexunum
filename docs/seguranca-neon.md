# Segurança dos dados (Neon, RLS)

## Regras

O site fala direto com a Data API do Neon, então quem protege os dados é o banco, não a tela. Todas as
tabelas do app têm RLS (regras de acesso por linha), definidas em `neon/migrations/0001_contas_planos_e_estudo.sql`:

| Tabelas | Quem lê | Quem grava |
|---|---|---|
| `respostas_usuario`, `resultados_simulado`, `questoes_importadas`, `perfis`, `revisoes`, `planos_estudo` | só o dono (`user_id = auth.uid()`) | só o dono, com `with check` (ninguém grava em nome de outro) |
| `assinaturas`, `uso_cotas`, `correcoes` | só o dono | só o servidor |
| `questoes`, `doutrinas` | amostra grátis para todos; o resto só com plano vigente (`plano_usuario()`) | só o servidor |
| `pratica_enunciados` | plano OAB | só o servidor |
| `pratica_espelhos`, `eventos_pagamento` | ninguém pela Data API (só o servidor) | só o servidor |

- O papel `anonymous` (visitante sem login) não acessa nenhuma tabela de aluno.
- As cotas são contadas por funções `security definer` (`consumir_cota`, `minhas_cotas`) que usam o
  `auth.uid()` do token; as versões `*_de(uid)` só podem ser chamadas pelo servidor.
- O servidor (funções da Vercel) usa o papel `lexunum_servidor`, que não é administrador: ele só passa
  pelo RLS graças à política "servidor: acesso total", criada tabela por tabela.

## O que foi testado no banco real (6/12/2026)

Com dois usuários de teste criados pelo Neon Auth e os tokens deles na Data API:

- sem login: 40 questões e 20 tópicos (a amostra grátis); `pratica_enunciados`, `pratica_espelhos`,
  `assinaturas` e `respostas_usuario` responderam "permission denied";
- o aluno A gravou uma resposta e a leu; o aluno B leu a mesma tabela e recebeu lista vazia;
- o aluno B tentou gravar uma resposta com o `user_id` do aluno A: recusado
  ("new row violates row-level security policy");
- o aluno B tentou criar uma assinatura OAB para si: recusado ("permission denied");
- com assinatura OAB ativa, o aluno A recebeu as 455 questões, os 94 tópicos e os 29 enunciados, e
  continuou sem acesso aos espelhos;
- a função `consumir_cota` contou o uso do plano gratuito (1 de 10).

Os usuários de teste foram apagados (os dados deles caem junto, por `on delete cascade`).

## Consulta de diagnóstico (Neon → SQL Editor)

```sql
select c.relname as tabela, c.relrowsecurity as rls_ativo,
       coalesce(json_agg(json_build_object('politica', p.policyname, 'comando', p.cmd, 'papeis', p.roles,
                'using', p.qual, 'check', p.with_check)) filter (where p.policyname is not null), '[]') as politicas
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
left join pg_policies p on p.schemaname = 'public' and p.tablename = c.relname
where c.relkind = 'r' and c.relname not in ('leis','dispositivos','precedentes')
group by c.relname, c.relrowsecurity
order by 1;
```

O esperado: `rls_ativo = true` em todas as tabelas do app.

## Segredos

- No navegador só há endereços públicos (Data API e Neon Auth). Nenhuma chave secreta.
- Na Vercel: `DATABASE_URL` (papel `lexunum_servidor`), `ANTHROPIC_API_KEY`, `MP_ACCESS_TOKEN`,
  `MP_WEBHOOK_SECRET`. Para trocar a senha do papel do servidor, veja `docs/configurar-neon.md`.
