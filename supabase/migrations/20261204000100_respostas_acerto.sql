-- 1.1 — Registra se cada resposta foi certa ou errada e quando foi dada.
-- Usado para a sequência de dias de estudo, a taxa de acerto por matéria e a revisão de erros.
alter table public.respostas_usuario add column if not exists acertou boolean;
alter table public.respostas_usuario add column if not exists created_at timestamptz not null default now();
create index if not exists respostas_usuario_user_data_idx on public.respostas_usuario (user_id, created_at desc);
