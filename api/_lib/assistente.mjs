// Assistente de IA das peças processuais (conversa sobre um caso ou um rascunho). Módulo sem dependências.
import { MODELO } from "./correcao.mjs";

export { MODELO };
export const LIMITE_MENSAGENS = 20;      // mensagens guardadas por conversa (as mais recentes)
export const LIMITE_CARACTERES = 12000;  // por mensagem
export const LIMITE_TOTAL = 60000;       // conversa inteira

export const SISTEMA_ASSISTENTE = `Você é o assistente de peças processuais do Lex Unum, uma plataforma de estudo para a 2ª fase do Exame de Ordem (OAB).
O aluno informa o tipo de peça e descreve um caso ou cola um rascunho. Ajude com: identificação da peça cabível, endereçamento,
qualificação das partes, estrutura (fatos, fundamentos, pedidos), teses e fundamentos legais, pedidos e requisitos formais.
Regras:
- Escreva em português do Brasil, de forma objetiva, com tópicos curtos.
- Cite artigos de lei e súmulas apenas quando tiver segurança de que existem e se aplicam; se não tiver, diga que o aluno deve conferir no Vade Mecum.
- Não invente jurisprudência, números de processo nem dados do caso. Quando faltar informação, pergunte.
- É material de estudo: não é consultoria jurídica e não substitui a correção da banca.`;

/* Normaliza a conversa enviada pelo site; devolve { mensagens } ou { erro }. */
export function prepararConversa(mensagens, tipoPeca) {
  if (!Array.isArray(mensagens) || mensagens.length === 0) return { erro: "Escreva uma mensagem." };
  const limpas = mensagens.slice(-LIMITE_MENSAGENS).map((m) => ({
    role: m && m.role === "assistant" ? "assistant" : "user",
    content: String((m && m.content) || "").slice(0, LIMITE_CARACTERES),
  })).filter((m) => m.content.trim());
  while (limpas.length && limpas[0].role !== "user") limpas.shift();
  if (!limpas.length || limpas[limpas.length - 1].role !== "user") return { erro: "Escreva uma mensagem." };
  const total = limpas.reduce((s, m) => s + m.content.length, 0);
  if (total > LIMITE_TOTAL) return { erro: "A conversa ficou longa demais. Comece uma nova." };
  const tipo = String(tipoPeca || "").slice(0, 120).trim();
  if (tipo) limpas[0] = { role: "user", content: `Tipo de peça: ${tipo}\n\n${limpas[0].content}` };
  return { mensagens: limpas };
}
