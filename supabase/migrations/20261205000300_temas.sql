-- 2.3 — Tema das questões (lista fechada por matéria) e registro do tema nas respostas.
alter table public.questoes add column if not exists tema text;
create index if not exists questoes_tema_idx on public.questoes (materia, tema);
alter table public.respostas_usuario add column if not exists tema text;
alter table public.respostas_usuario add column if not exists questao_id text;
