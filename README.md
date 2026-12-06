# Lex Unum — Plataforma de Estudos Jurídicos

Da faculdade à aprovação na OAB, sem trocar de plataforma. Publicado em https://lexunum.vercel.app
(a branch `main` publica sozinha na Vercel).

- **Vade Mecum** — 277 leis e códigos em texto integral (23 mil artigos), com busca por artigo ou palavra-chave.
- **Jurisprudência** — 33 mil precedentes do STF e do STJ, com link para a fonte oficial.
- **Doutrinas** — 94 tópicos de estudo em 20 matérias, com artigos e precedentes relacionados.
- **Peças processuais** — 88 modelos com cabimento, prazo, fundamento, requisitos, dicas e assistente de IA.
- **Banco de questões** — 455 questões autorais de 1ª fase em 20 matérias (incluindo Direito Eleitoral e
  Direito Financeiro), com explicação de cada alternativa, e questões discursivas de 2ª fase. Importação por PDF ou JSON.
- **Simulado OAB** — 80 questões na distribuição da FGV, 5 horas, nota de corte de 40, resultado por matéria,
  revisão e refazer só os erros. Demonstração de 20 questões sem login. Treino por nível.
- **Caderno de erros** — toda questão errada volta para revisão em 1, 7 e 30 dias (tela Revisar hoje).
- **Desempenho por tema** — acerto por tema, evolução semanal e a estimativa "Hoje você faria X de 80".
- **Correção de peças por IA** (plano OAB) — 21 enunciados de 2ª fase em 7 áreas e as discursivas, com espelho de
  correção no estilo FGV, nota por item e fundamentos que faltaram; 10 por mês.
- **Plano de estudo** (plano OAB) — agenda semanal até a data da prova, com peso pela distribuição e pelo desempenho.
- **Planos** — Gratuito, Estudante e OAB, com assinatura pelo Mercado Pago (Pix e cartão).
- **Notícias do Direito** — manchetes de Migalhas, Conjur, JOTA, STF e STJ.

## Planos e controle de acesso

| Recurso | Gratuito | Estudante | OAB |
|---|---|---|---|
| Vade Mecum e busca | livre | livre | livre |
| Jurisprudência | 20 consultas/dia | ilimitada | ilimitada |
| Doutrinas | 1º tópico de cada matéria | todas | todas |
| Questões de 1ª fase | 10/dia (amostra) | ilimitadas | ilimitadas |
| Simulado oficial (80 questões) | 1 de demonstração | 1/mês | ilimitados |
| Peças | ver o modelo | ver e copiar | ver e copiar |
| Correção de peça e discursiva por IA | não | não | 10/mês |
| Plano de estudo | não | não | sim |
| Caderno de erros, desempenho por tema | sim | sim | sim |

O conteúdo pago **não está no código do site**. O `index.html` (cerca de 220 KB) só traz o código; a amostra
grátis fica em `dados/` e o conteúdo completo fica nas tabelas `questoes` e `doutrinas` do Supabase,
liberadas pelas regras de acesso (RLS) para quem tem plano vigente. As cotas do plano gratuito são
contadas no servidor (`consumir_cota`).

Preços (a confirmar): Estudante R$ 19,90/mês ou R$ 149/ano; OAB R$ 39,90/mês (com 7 dias grátis) ou
R$ 119 por 6 meses. Ficam em `PLANOS` (`index.html`) e `PRECOS` (`supabase/functions/_shared/assinatura.js`).

## Estrutura

```
index.html                 aplicação (JavaScript puro, sem build; navegação por state.view)
estilos.css                estilos do index.html
js/                        telas carregadas sob demanda (plano-estudo.js)
og-imagem.png              imagem de compartilhamento (Open Graph)
dados/                     conteúdo grátis carregado sob demanda (amostra de questões, 1º tópico das doutrinas, peças)
termos.html, privacidade.html, legal.css   Termos de uso e Política de privacidade (rascunhos)
api/noticias.js            função serverless da Vercel: RSS do Google Notícias com cache de 30 min
supabase/migrations/       SQL das tabelas, funções e regras de acesso (rodar em ordem)
supabase/functions/        Edge Functions de pagamento: mp-assinar, mp-webhook, mp-cancelar
scripts/                   conteúdo editorial, builds, publicação no Supabase e importação do acervo
tests/                     testes headless (jsdom) com Neon e Supabase simulados
docs/                      passo a passo de configuração (autenticação, pagamentos, análise, segurança)
```

## Como rodar e testar (cmd do Windows)

```
cd C:\Users\Usuário\Lexunum
npm install
npm test
```

Para ver o site localmente (o carregamento de `dados/` exige um servidor; abrir o arquivo direto não funciona):

```
python -m http.server 8000
```

e abra http://localhost:8000.

## Conteúdo editorial

Cada questão usa `Q(matéria, nível, enunciado, [(alternativa, explicação) ×4], índice_correto, comentário, refs)`,
com explicações começando por "Correta:" ou "Errada:".

```
python scripts\exportar_indice.py
python scripts\questoes\validar.py scripts\acervo_indice.json index.html
python scripts\questoes\build.py
python scripts\doutrinas\build.py
python scripts\pecas\build.py
python scripts\questoes\gerar_revisao.py
python scripts\pratica\build.py
```

Toda questão precisa de um **tema** da lista fechada da matéria (`scripts/questoes/temas.py`); a atribuição fica em
`scripts/questoes/temas_atribuidos.json`. Para questões novas, rode `python scripts\questoes\sugerir_temas.py` e
revise as sugestões. Enunciados e espelhos da correção por IA ficam em `scripts/pratica/enunciados.py`.

- `exportar_indice.py` baixa do Neon o índice de leis e artigos usado pelo validador.
- `validar.py` confere estrutura, gabarito, duplicatas e se os artigos citados existem no acervo.
- Os `build.py` geram a amostra grátis em `dados/` e o conteúdo completo em `scripts/*/saida/` (fora do Git).
- `gerar_revisao.py` gera `scripts/questoes/revisao.csv` para o revisor jurídico, destacando as questões que
  citam STF, STJ ou TST.

Depois do build, publique o conteúdo pago no Supabase:

```
set SUPABASE_URL=https://xqlloqquxwyrrkeduzkx.supabase.co
set SUPABASE_SERVICE_ROLE_KEY=cole-aqui-a-chave-service_role
python scripts\publicar_supabase.py
```

## Acervo jurídico (Neon)

O Vade Mecum e a Jurisprudência consultam um banco Postgres no Neon (projeto `lex-unum`, região São Paulo)
pela Data API, com token anônimo e só leitura (tabelas `leis`, `dispositivos` e `precedentes`; funções
`buscar_dispositivos`, `buscar_precedentes` e `contar_precedentes`). Se o acervo estiver fora do ar, o app
mostra a seleção curada embutida no `index.html`.

Importar ou atualizar o acervo (dados da base aberta advocacia-aberta; textos legais e decisões não têm
proteção autoral, Lei 9.610/98, art. 8º, IV):

```
set NEON_DATABASE_URL=postgresql://USUARIO:SENHA@ep-....sa-east-1.aws.neon.tech/neondb?sslmode=require
python scripts\importar_acervo.py
python scripts\importar_acervo.py --so leis
```

A importação é idempotente. Não commite a connection string.

## Supabase

- Autenticação por e-mail e senha (com confirmação), redefinição de senha e Google.
- Tabelas: `respostas_usuario`, `resultados_simulado`, `questoes_importadas`, `perfis`, `assinaturas`,
  `eventos_pagamento`, `uso_cotas`, `questoes`, `doutrinas`, `pratica_enunciados`, `pratica_espelhos`, `correcoes`,
  `revisoes`, `planos_estudo`.
- Edge Functions: `peca-assistant` (IA das peças), `mp-assinar`, `mp-webhook`, `mp-cancelar`, `corrigir-peca`.
- A chave usada no front-end é a **publicável**. Segredos (Mercado Pago, IA, service_role) ficam só nas
  variáveis de ambiente do Supabase.

## Configuração pendente (dono)

1. Supabase: aplicar `supabase/migrations/` e publicar o conteúdo — `docs/configurar-pagamentos.md`.
2. Autenticação: URLs, confirmação de e-mail, SMTP e Google OAuth — `docs/configurar-autenticacao.md`.
3. Mercado Pago: aplicação, webhook, segredos e teste no sandbox — `docs/configurar-pagamentos.md`.
4. PostHog: chave pública em `ANALISE` — `docs/configurar-analise.md`.
5. Correção por IA: chave da Anthropic como segredo e publicação da função — `docs/configurar-correcao-ia.md`.
6. Página inicial: data do próximo Exame em `PROXIMA_PROVA` (contagem regressiva) e, quando houver, depoimentos
   reais e autorizados em `DEPOIMENTOS`.
7. Revisar por advogado `termos.html` e `privacidade.html` e preencher os campos destacados.
8. Revisão jurídica das questões e dos espelhos de correção: `scripts/questoes/revisao.csv`.
9. Segurança: rodar a consulta de diagnóstico — `docs/seguranca-supabase.md`.

---

Desenvolvido por [Feito em Código](https://github.com/Luiz204).
