-- Lex Unum (Neon) — 0002: cota diária do assistente de IA das peças.
-- O assistente usa a API da Anthropic (custo por mensagem): 20 mensagens por dia por aluno, em qualquer plano,
-- para evitar abuso. Para mudar o limite, altere o número em limite_cota e rode este arquivo de novo.

create or replace function public.limite_cota(p_recurso text, p_plano text, out limite integer, out mensal boolean)
language sql immutable set search_path = '' as $$
  select case
           when p_recurso = 'questao'          then case p_plano when 'gratuito' then 10 end
           when p_recurso = 'jurisprudencia'   then case p_plano when 'gratuito' then 20 end
           when p_recurso = 'simulado_oficial' then case p_plano when 'gratuito' then 0 when 'estudante' then 1 end
           when p_recurso = 'assistente_ia'    then 20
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
  if p_recurso not in ('questao','jurisprudencia','simulado_oficial','correcao_peca','assistente_ia') then raise exception 'recurso inválido'; end if;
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

create or replace function public.minhas_cotas_de(p_uid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_plano text := public.plano_de(p_uid); r text; res jsonb := '{}'::jsonb;
  v_lim integer; v_mensal boolean; v_usado integer;
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if p_uid is null then return jsonb_build_object('plano', 'gratuito'); end if;
  foreach r in array array['questao','jurisprudencia','simulado_oficial','correcao_peca','assistente_ia'] loop
    select l.limite, l.mensal into v_lim, v_mensal from public.limite_cota(r, v_plano) l;
    select coalesce(max(quantidade), 0) into v_usado from public.uso_cotas
     where user_id = p_uid and recurso = r and periodo = case when v_mensal then date_trunc('month', hoje)::date else hoje end;
    res := res || jsonb_build_object(r, jsonb_build_object('usado', v_usado, 'limite', v_lim));
  end loop;
  return res || jsonb_build_object('plano', v_plano);
end $$;
