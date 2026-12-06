# Correção de peças e discursivas por IA (plano OAB)

O aluno do plano OAB escolhe a área, escreve a peça e recebe a nota por item do espelho de correção,
os fundamentos que faltaram e comentários. Limite: 10 correções por mês (função `consumir_cota_de`).
A tela sempre mostra: "Correção automática para treino; não substitui a correção da banca".

## Como funciona

- Enunciados e espelhos: `scripts/pratica/enunciados.py` (21 peças, 3 por área, e os espelhos das
  discursivas que já existem no site). Pontos em centésimos: peça 5,00; discursiva 1,25.
- `python scripts\pratica\build.py` confere as somas, se os artigos citados existem no acervo e se
  há 3 enunciados por área, e gera `scripts\pratica\saida\pratica.json` (fora do Git).
- Tabelas: `pratica_enunciados` (o plano OAB lê), `pratica_espelhos` (só o servidor lê; o espelho
  nunca vai para o navegador) e `correcoes` (histórico; cada aluno lê só as suas).
- Função `/api/corrigir-peca` (Vercel; lógica em `api/_lib/rotas.mjs`): confere login, plano e cota; chama o Claude (`claude-opus-5-5`, com
  saída em JSON validada por schema e fallback automático em caso de recusa); limita a nota de cada
  item ao máximo do espelho; grava a correção e só então desconta a cota. Se a IA demorar ou falhar, a
  cota não é usada e o aluno vê uma mensagem clara.

## Assistente de peças

O assistente de IA da tela Peças usa a mesma chave, pela função `/api/peca-assistant`. Exige conta e
tem limite de 20 mensagens por dia por aluno, em qualquer plano (proteção contra abuso; o número fica
em `limite_cota`, migração `neon/migrations/0002_cota_assistente.sql`).

## Configurar

Enunciados, espelhos e tabelas já estão publicados no Neon. Falta só a chave da IA:

1. Crie uma chave de API em https://platform.claude.com (Settings → API Keys).
2. Vercel → projeto `lexunum` → **Settings → Environment Variables** → `ANTHROPIC_API_KEY` (Production e
   Preview). Nunca no `index.html`. Depois, **Deployments → ⋯ → Redeploy**.
3. Teste com uma conta do plano OAB: **Correção de peças (IA)** → área → **Praticar** → escreva → **Enviar
   para correção**. Na Vercel, **Logs** (filtro `/api/corrigir-peca`) mostra as chamadas.

Para publicar enunciados e espelhos editados: `python scripts\pratica\build.py` e depois
`python scripts\publicar_neon.py --so pratica_enunciados` e `--so pratica_espelhos` (`docs/configurar-neon.md`).

## Custos

Cada correção é uma chamada ao modelo com o enunciado, o espelho e a resposta (alguns milhares de
tokens). Acompanhe o gasto no painel da Anthropic; o limite de 10 por mês por aluno está na função
`limite_cota` (`neon/migrations/0001_contas_planos_e_estudo.sql`) e pode ser ajustado lá.

## Revisão

Os enunciados e espelhos são autorais e estão pendentes de revisão jurídica, como as questões.
