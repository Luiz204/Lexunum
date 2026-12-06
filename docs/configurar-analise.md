# Medição de uso (PostHog)

O site já envia os eventos abaixo, **só depois que o visitante aceita os cookies de análise**. Sem a
chave configurada, nada é carregado e o aviso de cookies nem aparece.

## Ativar

1. Crie uma conta em https://posthog.com e um projeto ("Lex Unum"). Escolha a região
   (EU é a mais próxima da LGPD; US também funciona).
2. Em **Project settings**, copie a **Project API Key** (começa com `phc_`). Ela é pública: pode ficar
   no front-end.
3. No `index.html`, procure `const ANALISE` e preencha:
   ```js
   const ANALISE = Object.assign({ chave: "phc_SUA_CHAVE", host: "https://us.i.posthog.com" }, ...
   ```
   Para a região EU, use `host: "https://eu.i.posthog.com"`.
4. Publique (commit + push). Ao abrir o site, o aviso de cookies aparece; aceite e navegue.
   Em **Activity** no PostHog, os eventos chegam em poucos segundos.

Configuração escolhida: sem gravação de sessão, sem captura automática de cliques, pessoas
identificadas só pelo id da conta (nunca pelo e-mail).

## Eventos

| Evento | Quando | Propriedades |
|---|---|---|
| `cadastro` | Conta criada (e-mail ou Google) | `metodo` |
| `login` | Login feito | `metodo` |
| `questao_respondida` | Resposta no banco, no treino, na revisão ou na demonstração da página inicial | `materia`, `nivel`, `acertou`, `origem` |
| `simulado_iniciado` | Início de simulado | `modo` (oab, demo, erros, treino), `questoes` |
| `simulado_concluido` | Fim de simulado | `modo`, `acertos`, `total`, `tempo` |
| `limite_atingido` | Aviso de limite do plano gratuito | `recurso` |
| `planos_visto` | Página Planos aberta | — |
| `checkout_iniciado` | Clique em "Ir para o pagamento" | `preco`, `teste` |
| `assinatura_ativa` | Pagamento confirmado na volta do Mercado Pago | `plano`, `status` |
| `assinatura_cancelada` | Cancelamento em Minha assinatura | `plano`, `reembolso` |
| `$pageview` | Troca de tela | `tela` |
| `cta_simulado_gratis` | Clique em "Fazer simulado grátis" na página inicial | — |
| `correcao_enviada` / `correcao_concluida` | Peça ou discursiva enviada e corrigida pela IA | `tipo`, `enunciado`, `nota` |
| `plano_estudo_gerado` | Agenda do plano de estudo montada | `horas_dia`, `dias` |

Todos os eventos levam também a propriedade `plano` (gratuito, estudante ou oab).

## Funis sugeridos

- **Aquisição:** `$pageview` → `cta_simulado_gratis` → `simulado_iniciado` (demo) → `simulado_concluido` → `cadastro`.
- **Valor do plano OAB:** `assinatura_ativa` → `correcao_concluida` / `plano_estudo_gerado` nas primeiras semanas.
- **Conversão:** `limite_atingido` → `planos_visto` → `checkout_iniciado` → `assinatura_ativa`.
- **Retenção:** pessoas com `questao_respondida` em semanas seguidas.

`assinatura_ativa` é registrado no navegador, na volta do pagamento. Para números financeiros
exatos, use a tabela `assinaturas` do Supabase como fonte da verdade.
