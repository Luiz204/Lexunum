-- 2.2 — Caderno de erros com revisão espaçada (1, 7 e 30 dias; errar de novo reinicia).
create table if not exists public.revisoes (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  questao_id text not null,
  materia text not null,
  etapa smallint not null default 0 check (etapa between 0 and 2),   -- 0: revisar em 1 dia; 1: em 7; 2: em 30
  proxima_em date not null,
  erros integer not null default 1,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, questao_id)
);
create index if not exists revisoes_vencidas_idx on public.revisoes (user_id, proxima_em);
alter table public.revisoes enable row level security;
drop policy if exists "revisoes: dono lê" on public.revisoes;
create policy "revisoes: dono lê" on public.revisoes for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "revisoes: dono cria" on public.revisoes;
create policy "revisoes: dono cria" on public.revisoes for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "revisoes: dono altera" on public.revisoes;
create policy "revisoes: dono altera" on public.revisoes for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "revisoes: dono apaga" on public.revisoes;
create policy "revisoes: dono apaga" on public.revisoes for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.revisoes from anon;
grant select, insert, update, delete on public.revisoes to authenticated;
