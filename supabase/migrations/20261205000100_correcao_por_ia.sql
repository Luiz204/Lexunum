-- 2.1 — Correção de peças e discursivas por IA (plano OAB, 10 por mês).
-- Enunciados: o plano OAB lê. Espelhos de correção: só o servidor (Edge Function corrigir-peca) lê.

create table if not exists public.pratica_enunciados (
  id text primary key,
  tipo text not null check (tipo in ('peca','discursiva')),
  area text not null,
  titulo text not null,
  peca text,
  enunciado text not null,
  nota_maxima numeric(4,2) not null,
  ordem integer,
  atualizado_em timestamptz not null default now()
);
alter table public.pratica_enunciados enable row level security;
drop policy if exists "pratica_enunciados: plano OAB lê" on public.pratica_enunciados;
create policy "pratica_enunciados: plano OAB lê" on public.pratica_enunciados
  for select to authenticated using ((select public.plano_usuario()) = 'oab');
revoke insert, update, delete on public.pratica_enunciados from anon, authenticated;
grant select on public.pratica_enunciados to authenticated;

create table if not exists public.pratica_espelhos (
  enunciado_id text primary key references public.pratica_enunciados(id) on delete cascade,
  itens jsonb not null,
  atualizado_em timestamptz not null default now()
);
alter table public.pratica_espelhos enable row level security;
revoke all on public.pratica_espelhos from anon, authenticated; -- sem políticas: só a chave de serviço

create table if not exists public.correcoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  enunciado_id text not null references public.pratica_enunciados(id),
  resposta text not null,
  resultado jsonb not null,
  nota numeric(4,2) not null,
  nota_maxima numeric(4,2) not null,
  modelo text,
  created_at timestamptz not null default now()
);
create index if not exists correcoes_user_idx on public.correcoes (user_id, created_at desc);
alter table public.correcoes enable row level security;
drop policy if exists "correcoes: dono lê" on public.correcoes;
create policy "correcoes: dono lê" on public.correcoes for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.correcoes from anon, authenticated; -- gravadas só pela Edge Function
grant select on public.correcoes to authenticated;
