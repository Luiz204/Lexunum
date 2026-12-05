# Correção de peças e discursivas por IA (plano OAB)

O aluno do plano OAB escolhe a área, escreve a peça e recebe a nota por item do espelho de correção,
os fundamentos que faltaram e comentários. Limite: 10 correções por mês (função `consumir_cota`).
A tela sempre mostra: "Correção automática para treino; não substitui a correção da banca".

## Como funciona

- Enunciados e espelhos: `scripts/pratica/enunciados.py` (21 peças, 3 por área, e os espelhos das
  discursivas que já existem no site). Pontos em centésimos: peça 5,00; discursiva 1,25.
- `python scripts\pratica\build.py` confere as somas, se os artigos citados existem no acervo e se
  há 3 enunciados por área, e gera `scripts\pratica\saida\pratica.json` (fora do Git).
- Tabelas: `pratica_enunciados` (o plano OAB lê), `pratica_espelhos` (só o servidor lê; o espelho
  nunca vai para o navegador) e `correcoes` (histórico; cada aluno lê só as suas).
- Edge Function `corrigir-peca`: confere login, plano e cota; chama o Claude (`claude-opus-5-5`, com
  saída em JSON validada por schema e fallback automático em caso de recusa); limita a nota de cada
  item ao máximo do espelho; grava a correção e só então desconta a cota. Se a IA demorar ou falhar, a
  cota não é usada e o aluno vê uma mensagem clara.

## Configurar (cmd do Windows)

1. Crie uma chave de API em https://platform.claude.com (Settings → API Keys).
2. Aplique a migração e publique os enunciados:
   ```
   npx supabase db push
   python scripts\pratica\build.py
   set SUPABASE_URL=https://xqlloqquxwyrrkeduzkx.supabase.co
   set SUPABASE_SERVICE_ROLE_KEY=cole-aqui-a-chave-service_role
   python scripts\publicar_supabase.py --so pratica_enunciados
   python scripts\publicar_supabase.py --so pratica_espelhos
   ```
3. Guarde a chave da IA como segredo (nunca no `index.html`) e publique a função:
   ```
   npx supabase secrets set ANTHROPIC_API_KEY=cole-a-chave
   npx supabase functions deploy corrigir-peca
   ```
4. Teste com uma conta do plano OAB: **Correção de peças (IA)** → área → **Praticar** → escreva → **Enviar
   para correção**. Em **Edge Functions → corrigir-peca → Logs** aparecem as chamadas.

## Custos

Cada correção é uma chamada ao modelo com o enunciado, o espelho e a resposta (alguns milhares de
tokens). Acompanhe o gasto no painel da Anthropic; o limite de 10 por mês por aluno está na função
`limite_cota` (migração 0300) e pode ser ajustado lá.

## Revisão

Os enunciados e espelhos são autorais e estão pendentes de revisão jurídica, como as questões.
