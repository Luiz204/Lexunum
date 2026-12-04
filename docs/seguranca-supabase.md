# Segurança do Supabase (RLS) — revisão da etapa 1.9

## O que foi revisado

As tabelas com dados de cada usuário: `respostas_usuario`, `resultados_simulado` e
`questoes_importadas`. A regra exigida é: **cada usuário só lê e escreve as próprias linhas**.

## O que encontrei

1. **Não consegui inspecionar o projeto ao vivo.** O projeto Supabase do Lex Unum
   (`xqlloqquxwyrrkeduzkx`) não está entre os projetos acessíveis pela integração usada no
   desenvolvimento, então não li as políticas atuais. Rode a consulta de diagnóstico abaixo e guarde
   o resultado antes de aplicar a migração.
2. **O site não pode ser a proteção.** O `index.html` filtra as consultas por `user_id`, mas a chave
   publicável fica no navegador: qualquer pessoa pode chamar a API do Supabase diretamente. Só o
   RLS protege os dados.
3. **Políticas permissivas se somam.** Se existir qualquer política antiga aberta (ex.: `using (true)`
   ou uma política para `anon`), ela libera tudo, mesmo que haja outra política correta.
4. **Risco de forjar o dono da linha.** Sem `with check` no `insert`, um usuário poderia gravar linhas
   em nome de outro (ex.: um resultado de simulado no histórico de outra pessoa).

## O que a migração faz

`supabase/migrations/20261204000500_rls_tabelas_do_usuario.sql`, para cada uma das três tabelas:

- remove **todas** as políticas existentes (por causa do item 3);
- ativa e força o RLS;
- cria quatro políticas só para `authenticated`: ler, criar, alterar e apagar apenas onde
  `user_id = auth.uid()` (com `with check` no insert e no update);
- revoga o acesso do papel `anon`;
- define `user_id` com valor padrão `auth.uid()` (quando a coluna é `uuid`).

A migração foi testada num banco Postgres de teste com o `auth.uid()` simulado: uma política aberta
plantada antes foi removida; o usuário B passou a ver só as próprias respostas; a tentativa de
alterar a linha do usuário A não afetou nada; e a tentativa de inserir um resultado em nome do
usuário A foi recusada ("new row violates row-level security policy").

As tabelas novas desta fase (`perfis`, `assinaturas`, `uso_cotas`, `questoes`, `doutrinas`,
`eventos_pagamento`) já nascem com RLS (migrações 0200 e 0300): o usuário só lê a própria
assinatura e as próprias cotas e não consegue alterá-las; só as Edge Functions (chave de serviço)
escrevem nelas.

## Consulta de diagnóstico (rode no SQL Editor antes e depois)

```sql
select c.relname as tabela,
       c.relrowsecurity as rls_ativo,
       c.relforcerowsecurity as rls_forcado,
       coalesce(json_agg(json_build_object('politica', p.policyname, 'comando', p.cmd, 'papeis', p.roles,
                'using', p.qual, 'check', p.with_check)) filter (where p.policyname is not null), '[]') as politicas
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
left join pg_policies p on p.schemaname = 'public' and p.tablename = c.relname
where c.relname in ('respostas_usuario','resultados_simulado','questoes_importadas','assinaturas','perfis','uso_cotas','questoes','doutrinas')
group by c.relname, c.relrowsecurity, c.relforcerowsecurity
order by 1;
```

O esperado depois da migração: `rls_ativo = true` em todas, e nas três tabelas do usuário apenas
as políticas "dono lê", "dono cria", "dono altera" e "dono apaga", com `using`/`check`
`(user_id = (select auth.uid()))`.

Também vale abrir **Advisors → Security Advisor** no painel do Supabase e conferir se não há alertas.
