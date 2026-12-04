-- 1.4 — Registro do aceite dos Termos de uso e da Política de privacidade.
create table if not exists public.perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  termos_versao text,
  termos_aceitos_em timestamptz,
  created_at timestamptz not null default now()
);
alter table public.perfis enable row level security;
grant select, insert, update on public.perfis to authenticated;

drop policy if exists "perfis: dono lê" on public.perfis;
create policy "perfis: dono lê" on public.perfis for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "perfis: dono cria" on public.perfis;
create policy "perfis: dono cria" on public.perfis for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "perfis: dono atualiza" on public.perfis;
create policy "perfis: dono atualiza" on public.perfis for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- No cadastro por e-mail ainda não há sessão: o aceite chega nos metadados do usuário e é copiado aqui.
create or replace function public.criar_perfil_novo_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (user_id, termos_versao, termos_aceitos_em)
  values (
    new.id,
    new.raw_user_meta_data->>'termos_versao',
    nullif(new.raw_user_meta_data->>'termos_aceitos_em', '')::timestamptz
  )
  on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_usuario_perfil on auth.users;
create trigger ao_criar_usuario_perfil after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();
