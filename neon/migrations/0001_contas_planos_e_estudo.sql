-- Lex Unum no Neon: contas (Neon Auth), progresso, assinaturas, cotas, conteúdo pago e estudo.
-- Substitui as migrações do Supabase (que nunca existiu em produção). Seguro para rodar de novo.
-- Usuários ficam em neon_auth."user" (Neon Auth). auth.uid() devolve o id do usuário do JWT da Data API.
-- Papéis da Data API: anonymous (sem login) e authenticated (logado). O servidor (funções da Vercel)
-- usa o papel lexunum_servidor, que tem acesso total às tabelas e chama as funções *_de(uid).

/* ================= Progresso do aluno ================= */
create table if not exists public.respostas_usuario (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references neon_auth."user"(id) on delete cascade,
  materia text not null,
  enunciado text not null,
  acertou boolean,
  tema text,
  questao_id text,
  created_at timestamptz not null default now()
);
create index if not exists respostas_usuario_user_data_idx on public.respostas_usuario (user_id, created_at desc);

create table if not exists public.resultados_simulado (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references neon_auth."user"(id) on delete cascade,
  acertos integer not null,
  total integer not null,
  tempo_segundos integer,
  modo text,
  por_materia jsonb,
  questoes text[],
  created_at timestamptz not null default now()
);
create index if not exists resultados_simulado_user_idx on public.resultados_simulado (user_id, created_at desc);

create table if not exists public.questoes_importadas (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references neon_auth."user"(id) on delete cascade,
  materia text not null,
  enunciado text not null,
  alternativas jsonb not null,
  correta integer not null,
  comentario text,
  created_at timestamptz not null default now()
);

create table if not exists public.perfis (
  user_id uuid primary key default auth.uid() references neon_auth."user"(id) on delete cascade,
  termos_versao text,
  termos_aceitos_em timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.revisoes (
  user_id uuid not null default auth.uid() references neon_auth."user"(id) on delete cascade,
  questao_id text not null,
  materia text not null,
  etapa smallint not null default 0 check (etapa between 0 and 2),
  proxima_em date not null,
  erros integer not null default 1,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, questao_id)
);

create table if not exists public.planos_estudo (
  user_id uuid primary key default auth.uid() references neon_auth."user"(id) on delete cascade,
  data_prova date not null,
  horas_dia numeric(4,1) not null check (horas_dia > 0 and horas_dia <= 12),
  dias_semana smallint[] not null,
  agenda jsonb not null default '[]'::jsonb,
  atualizado_em timestamptz not null default now()
);

/* Cada aluno lê e escreve só as próprias linhas. Remove políticas antigas antes (políticas se somam). */
do $$
declare t text; p record;
begin
  foreach t in array array['respostas_usuario','resultados_simulado','questoes_importadas','perfis','revisoes','planos_estudo'] loop
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "dono lê" on public.%I for select to authenticated using (user_id = (select auth.uid()))', t);
    execute format('create policy "dono cria" on public.%I for insert to authenticated with check (user_id = (select auth.uid()))', t);
    execute format('create policy "dono altera" on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('create policy "dono apaga" on public.%I for delete to authenticated using (user_id = (select auth.uid()))', t);
    execute format('revoke all on public.%I from anonymous', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

/* ================= Assinaturas (escritas só pelo servidor) ================= */
create table if not exists public.assinaturas (
  user_id uuid primary key references neon_auth."user"(id) on delete cascade,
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
create policy "assinaturas: dono lê a própria linha" on public.assinaturas for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.assinaturas from anonymous, authenticated;
grant select on public.assinaturas to authenticated;

create table if not exists public.eventos_pagamento (
  id text primary key,
  payload jsonb,
  recebido_em timestamptz not null default now()
);
alter table public.eventos_pagamento enable row level security;
revoke all on public.eventos_pagamento from anonymous, authenticated;

/* Plano vigente: versão do servidor (uid explícito) e versão do navegador (usuário do JWT). */
create or replace function public.plano_de(p_uid uuid) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select a.plano from public.assinaturas a
    where a.user_id = p_uid and a.status in ('ativa','teste','cancelada') and a.periodo_fim > now()
  ), 'gratuito')
$$;
create or replace function public.plano_usuario() returns text
language sql stable security definer set search_path = '' as $$ select public.plano_de(auth.uid()) $$;
revoke all on function public.plano_de(uuid) from public, anonymous, authenticated;
revoke all on function public.plano_usuario() from public;
grant execute on function public.plano_usuario() to anonymous, authenticated;

/* ================= Cotas por plano ================= */
create table if not exists public.uso_cotas (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  recurso text not null,
  periodo date not null,
  quantidade integer not null default 0,
  itens text[] not null default '{}',
  primary key (user_id, recurso, periodo)
);
alter table public.uso_cotas enable row level security;
drop policy if exists "uso_cotas: dono lê" on public.uso_cotas;
create policy "uso_cotas: dono lê" on public.uso_cotas for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.uso_cotas from anonymous, authenticated;
grant select on public.uso_cotas to authenticated;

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

create or replace function public.consumir_cota_de(p_uid uuid, p_recurso text, p_item text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_plano text := public.plano_de(p_uid);
  v_lim integer; v_mensal boolean; v_periodo date; v_uso public.uso_cotas;
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if p_uid is null then raise exception 'login necessário' using errcode = '28000'; end if;
  if p_recurso not in ('questao','jurisprudencia','simulado_oficial','correcao_peca') then raise exception 'recurso inválido'; end if;
  select l.limite, l.mensal into v_lim, v_mensal from public.limite_cota(p_recurso, v_plano) l;
  v_periodo := case when v_mensal then date_trunc('month', hoje)::date else hoje end;
  insert into public.uso_cotas (user_id, recurso, periodo) values (p_uid, p_recurso, v_periodo) on conflict do nothing;
  select * into v_uso from public.uso_cotas where user_id = p_uid and recurso = p_recurso and periodo = v_periodo for update;
  if p_item is not null and p_item = any(v_uso.itens) then
    return jsonb_build_object('permitido', true, 'usado', v_uso.quantidade, 'limite', v_lim, 'plano', v_plano);
  end if;
  if v_lim is not null and v_uso.quantidade >= v_lim then
    return jsonb_build_object('permitido', false, 'usado', v_uso.quantidade, 'limite', v_lim, 'plano', v_plano);
  end if;
  update public.uso_cotas set quantidade = quantidade + 1,
         itens = case when p_item is null then itens else array_append(itens, p_item) end
   where user_id = p_uid and recurso = p_recurso and periodo = v_periodo
   returning * into v_uso;
  return jsonb_build_object('permitido', true, 'usado', v_uso.quantidade, 'limite', v_lim, 'plano', v_plano);
end $$;
create or replace function public.consumir_cota(p_recurso text, p_item text default null)
returns jsonb language sql security definer set search_path = '' as $$ select public.consumir_cota_de(auth.uid(), p_recurso, p_item) $$;

create or replace function public.minhas_cotas_de(p_uid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_plano text := public.plano_de(p_uid); r text; res jsonb := '{}'::jsonb;
  v_lim integer; v_mensal boolean; v_usado integer;
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if p_uid is null then return jsonb_build_object('plano', 'gratuito'); end if;
  foreach r in array array['questao','jurisprudencia','simulado_oficial','correcao_peca'] loop
    select l.limite, l.mensal into v_lim, v_mensal from public.limite_cota(r, v_plano) l;
    select coalesce(max(quantidade), 0) into v_usado from public.uso_cotas
     where user_id = p_uid and recurso = r and periodo = case when v_mensal then date_trunc('month', hoje)::date else hoje end;
    res := res || jsonb_build_object(r, jsonb_build_object('usado', v_usado, 'limite', v_lim));
  end loop;
  return res || jsonb_build_object('plano', v_plano);
end $$;
create or replace function public.minhas_cotas() returns jsonb
language sql stable security definer set search_path = '' as $$ select public.minhas_cotas_de(auth.uid()) $$;

revoke all on function public.consumir_cota_de(uuid, text, text) from public, anonymous, authenticated;
revoke all on function public.minhas_cotas_de(uuid) from public, anonymous, authenticated;
revoke all on function public.consumir_cota(text, text) from public;
revoke all on function public.minhas_cotas() from public;
grant execute on function public.consumir_cota(text, text) to authenticated;
grant execute on function public.minhas_cotas() to authenticated;

/* ================= Conteúdo pago (publicado pelos build.py) ================= */
create table if not exists public.questoes (
  id text primary key,
  materia text not null,
  tema text,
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
create index if not exists questoes_materia_idx on public.questoes (materia, tema);
alter table public.questoes enable row level security;
drop policy if exists "questoes: amostra grátis ou plano pago" on public.questoes;
create policy "questoes: amostra grátis ou plano pago" on public.questoes
  for select to anonymous, authenticated using (gratuita or (select public.plano_usuario()) <> 'gratuito');
revoke all on public.questoes from anonymous, authenticated;
grant select on public.questoes to anonymous, authenticated;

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
  for select to anonymous, authenticated using (gratuita or (select public.plano_usuario()) <> 'gratuito');
revoke all on public.doutrinas from anonymous, authenticated;
grant select on public.doutrinas to anonymous, authenticated;

/* ================= Prática de 2ª fase e correção por IA ================= */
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
revoke all on public.pratica_enunciados from anonymous, authenticated;
grant select on public.pratica_enunciados to authenticated;

create table if not exists public.pratica_espelhos (
  enunciado_id text primary key references public.pratica_enunciados(id) on delete cascade,
  itens jsonb not null,
  atualizado_em timestamptz not null default now()
);
alter table public.pratica_espelhos enable row level security;
revoke all on public.pratica_espelhos from anonymous, authenticated;

create table if not exists public.correcoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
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
revoke all on public.correcoes from anonymous, authenticated;
grant select on public.correcoes to authenticated;

/* ================= Papel do servidor (funções da Vercel) ================= */
-- Criado pelo painel/API do Neon com acesso read_write ao schema public (sem ser administrador).
-- Como não é dono das tabelas, passa pelo RLS: cada tabela do app ganha uma política só para ele.
do $$
declare t text; p record;
begin
  if not exists (select 1 from pg_roles where rolname = 'lexunum_servidor') then
    raise notice 'papel lexunum_servidor não existe: crie-o no Neon (read_write) e rode de novo este bloco';
    return;
  end if;
  foreach t in array array['respostas_usuario','resultados_simulado','questoes_importadas','perfis','revisoes','planos_estudo',
                           'assinaturas','eventos_pagamento','uso_cotas','questoes','doutrinas','pratica_enunciados','pratica_espelhos','correcoes'] loop
    execute format('drop policy if exists "servidor: acesso total" on public.%I', t);
    execute format('create policy "servidor: acesso total" on public.%I for all to lexunum_servidor using (true) with check (true)', t);
    execute format('grant select, insert, update, delete on public.%I to lexunum_servidor', t);
  end loop;
  execute 'grant execute on function public.plano_de(uuid), public.consumir_cota_de(uuid, text, text), public.minhas_cotas_de(uuid) to lexunum_servidor';
  execute 'grant usage on schema neon_auth to lexunum_servidor';
  execute 'grant select on neon_auth."user" to lexunum_servidor';
end $$;
