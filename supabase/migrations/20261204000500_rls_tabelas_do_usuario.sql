-- 1.9 — Segurança: cada usuário só lê e escreve as próprias linhas em
-- respostas_usuario, resultados_simulado e questoes_importadas.
--
-- Por que remover as políticas existentes: no Postgres, políticas permissivas se somam (OR). Se houver
-- alguma política antiga aberta (ex.: "using (true)"), ela anula as regras certas. Por isso esta
-- migração apaga TODAS as políticas dessas três tabelas e recria apenas as do dono.
-- Antes de rodar, veja o estado atual com a consulta de diagnóstico em docs/seguranca-supabase.md.
do $$
declare
  t text; p record; tipo text; expr text;
begin
  foreach t in array array['respostas_usuario','resultados_simulado','questoes_importadas'] loop
    if to_regclass('public.' || t) is null then
      raise notice 'tabela public.% não existe, pulando', t;
      continue;
    end if;
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    select data_type into tipo from information_schema.columns
     where table_schema = 'public' and table_name = t and column_name = 'user_id';
    if tipo is null then raise exception 'public.% não tem a coluna user_id', t; end if;
    expr := case when tipo = 'uuid' then 'user_id = (select auth.uid())' else 'user_id = (select auth.uid())::text' end;
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('create policy "dono lê" on public.%I for select to authenticated using (%s)', t, expr);
    execute format('create policy "dono cria" on public.%I for insert to authenticated with check (%s)', t, expr);
    execute format('create policy "dono altera" on public.%I for update to authenticated using (%s) with check (%s)', t, expr, expr);
    execute format('create policy "dono apaga" on public.%I for delete to authenticated using (%s)', t, expr);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    if tipo = 'uuid' then
      execute format('alter table public.%I alter column user_id set default auth.uid()', t);
    end if;
  end loop;
end $$;
