-- 1.6 — Simulado no formato oficial: detalhamento por matéria e questões sorteadas.
alter table public.resultados_simulado add column if not exists modo text;            -- 'oab' | 'demo' | 'treino' | 'erros'
alter table public.resultados_simulado add column if not exists por_materia jsonb;    -- {"Direito Civil": {"acertos": 4, "total": 6}, ...}
alter table public.resultados_simulado add column if not exists questoes text[];      -- ids sorteados (evita repetir nos próximos)
alter table public.resultados_simulado add column if not exists created_at timestamptz not null default now();
