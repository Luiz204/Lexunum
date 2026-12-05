-- 2.4 — Plano de estudo com data (plano OAB): configuração e agenda do aluno.
create table if not exists public.planos_estudo (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  data_prova date not null,
  horas_dia numeric(4,1) not null check (horas_dia > 0 and horas_dia <= 12),
  dias_semana smallint[] not null,
  agenda jsonb not null default '[]'::jsonb,
  atualizado_em timestamptz not null default now()
);
alter table public.planos_estudo enable row level security;
drop policy if exists "planos_estudo: dono lê" on public.planos_estudo;
create policy "planos_estudo: dono lê" on public.planos_estudo for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "planos_estudo: dono cria" on public.planos_estudo;
create policy "planos_estudo: dono cria" on public.planos_estudo for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "planos_estudo: dono altera" on public.planos_estudo;
create policy "planos_estudo: dono altera" on public.planos_estudo for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.planos_estudo from anon;
grant select, insert, update on public.planos_estudo to authenticated;
