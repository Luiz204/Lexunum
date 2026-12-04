-- 1.5 — Assinaturas (Mercado Pago), cotas por plano e conteúdo pago protegido por RLS.

/* ---------------- Assinaturas ---------------- */
create table if not exists public.assinaturas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plano text not null check (plano in ('estudante','oab')),
  status text not null check (status in ('pendente','teste','ativa','cancelada','pausada','expirada')),
  periodo_fim timestamptz,
  gateway text not null default 'mercadopago',
  gateway_id text,
  preco_id text,
  tipo text check (tipo in ('recorrente','avulsa')),
  teste_usado boolean not null default false,
  cancelada_em timestamptz,
  ultimo_pagamento_id text,
  primeiro_pagamento_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists assinaturas_gateway_idx on public.assinaturas (gateway_id);
alter table public.assinaturas enable row level security;
drop policy if exists "assinaturas: dono lê a própria linha" on public.assinaturas;
create policy "assinaturas: dono lê a própria linha" on public.assinaturas
  for select to authenticated using (user_id = (select auth.uid()));
-- Sem políticas de escrita: só as Edge Functions (chave de serviço) alteram assinaturas.
revoke insert, update, delete on public.assinaturas from anon, authenticated;
grant select on public.assinaturas to authenticated;

/* Eventos de pagamento já processados (idempotência do webhook). Só a chave de serviço acessa. */
create table if not exists public.eventos_pagamento (
  id text primary key,
  payload jsonb,
  recebido_em timestamptz not null default now()
);
alter table public.eventos_pagamento enable row level security;
revoke all on public.eventos_pagamento from anon, authenticated;

/* Plano vigente do usuário logado: 'gratuito', 'estudante' ou 'oab'. */
create or replace function public.plano_usuario() returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select a.plano from public.assinaturas a
    where a.user_id = auth.uid()
      and a.status in ('ativa','teste','cancelada')
      and a.periodo_fim > now()
  ), 'gratuito')
$$;
revoke all on function public.plano_usuario() from public;
grant execute on function public.plano_usuario() to anon, authenticated;

/* ---------------- Cotas de uso por plano ---------------- */
create table if not exists public.uso_cotas (
  user_id uuid not null references auth.users(id) on delete cascade,
  recurso text not null,
  periodo date not null,
  quantidade integer not null default 0,
  itens text[] not null default '{}',
  primary key (user_id, recurso, periodo)
);
alter table public.uso_cotas enable row level security;
drop policy if exists "uso_cotas: dono lê" on public.uso_cotas;
create policy "uso_cotas: dono lê" on public.uso_cotas for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.uso_cotas from anon, authenticated;
grant select on public.uso_cotas to authenticated;

/* Limites: null = ilimitado. Janela diária ou mensal no fuso de Brasília. */
create or replace function public.limite_cota(p_recurso text, p_plano text, out limite integer, out mensal boolean)
language sql immutable set search_path = '' as $$
  select case
           when p_recurso = 'questao'          then case p_plano when 'gratuito' then 10 end
           when p_recurso = 'jurisprudencia'   then case p_plano when 'gratuito' then 20 end
           when p_recurso = 'simulado_oficial' then case p_plano when 'gratuito' then 0 when 'estudante' then 1 end
           when p_recurso = 'correcao_peca'    then case p_plano when 'oab' then 10 else 0 end
         end,
         p_recurso in ('simulado_oficial','correcao_peca')
$$;

/* Consome uma unidade da cota (o mesmo item no mesmo período só conta uma vez). */
create or replace function public.consumir_cota(p_recurso text, p_item text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_plano text := public.plano_usuario();
  v_lim integer; v_mensal boolean; v_periodo date; v_uso public.uso_cotas;
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if p_recurso not in ('questao','jurisprudencia','simulado_oficial','correcao_peca') then raise exception 'recurso inválido'; end if;
  select l.limite, l.mensal into v_lim, v_mensal from public.limite_cota(p_recurso, v_plano) l;
  v_periodo := case when v_mensal then date_trunc('month', hoje)::date else hoje end;
  insert into public.uso_cotas (user_id, recurso, periodo) values (uid, p_recurso, v_periodo) on conflict do nothing;
  select * into v_uso from public.uso_cotas where user_id = uid and recurso = p_recurso and periodo = v_periodo for update;
  if p_item is not null and p_item = any(v_uso.itens) then
    return jsonb_build_object('permitido', true, 'usado', v_uso.quantidade, 'limite', v_lim, 'plano', v_plano);
  end if;
  if v_lim is not null and v_uso.quantidade >= v_lim then
    return jsonb_build_object('permitido', false, 'usado', v_uso.quantidade, 'limite', v_lim, 'plano', v_plano);
  end if;
  update public.uso_cotas set quantidade = quantidade + 1,
         itens = case when p_item is null then itens else array_append(itens, p_item) end
   where user_id = uid and recurso = p_recurso and periodo = v_periodo
   returning * into v_uso;
  return jsonb_build_object('permitido', true, 'usado', v_uso.quantidade, 'limite', v_lim, 'plano', v_plano);
end $$;
revoke all on function public.consumir_cota(text, text) from public;
grant execute on function public.consumir_cota(text, text) to authenticated;

/* Uso atual de todas as cotas (para mostrar "Você usou X de Y"). */
create or replace function public.minhas_cotas() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); v_plano text := public.plano_usuario(); r text; res jsonb := '{}'::jsonb;
  v_lim integer; v_mensal boolean; v_usado integer;
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if uid is null then return jsonb_build_object('plano', 'gratuito'); end if;
  foreach r in array array['questao','jurisprudencia','simulado_oficial','correcao_peca'] loop
    select l.limite, l.mensal into v_lim, v_mensal from public.limite_cota(r, v_plano) l;
    select coalesce(max(quantidade), 0) into v_usado from public.uso_cotas
     where user_id = uid and recurso = r and periodo = case when v_mensal then date_trunc('month', hoje)::date else hoje end;
    res := res || jsonb_build_object(r, jsonb_build_object('usado', v_usado, 'limite', v_lim));
  end loop;
  return res || jsonb_build_object('plano', v_plano);
end $$;
revoke all on function public.minhas_cotas() from public;
grant execute on function public.minhas_cotas() to authenticated;

/* ---------------- Conteúdo pago (publicado pelos scripts build.py) ---------------- */
create table if not exists public.questoes (
  id text primary key,
  materia text not null,
  nivel text not null check (nivel in ('facil','medio','dificil')),
  enunciado text not null,
  alternativas jsonb not null,
  explicacoes jsonb,
  correta smallint not null check (correta between 0 and 3),
  comentario text,
  refs text[] not null default '{}',
  gratuita boolean not null default false,
  ordem integer,
  atualizado_em timestamptz not null default now()
);
create index if not exists questoes_materia_idx on public.questoes (materia, nivel);
alter table public.questoes enable row level security;
drop policy if exists "questoes: amostra grátis ou plano pago" on public.questoes;
create policy "questoes: amostra grátis ou plano pago" on public.questoes
  for select to anon, authenticated using (gratuita or (select public.plano_usuario()) <> 'gratuito');
revoke insert, update, delete on public.questoes from anon, authenticated;
grant select on public.questoes to anon, authenticated;

create table if not exists public.doutrinas (
  materia text not null,
  ordem integer not null,
  titulo text not null,
  dados jsonb not null,
  gratuita boolean not null default false,
  atualizado_em timestamptz not null default now(),
  primary key (materia, ordem)
);
alter table public.doutrinas enable row level security;
drop policy if exists "doutrinas: 1º tópico grátis ou plano pago" on public.doutrinas;
create policy "doutrinas: 1º tópico grátis ou plano pago" on public.doutrinas
  for select to anon, authenticated using (gratuita or (select public.plano_usuario()) <> 'gratuito');
revoke insert, update, delete on public.doutrinas from anon, authenticated;
grant select on public.doutrinas to anon, authenticated;
