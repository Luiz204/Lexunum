// Lógica das rotas /api (Vercel). Cada rota recebe a requisição e as dependências (banco, Mercado Pago, IA),
// o que permite testar sem rede. Os arquivos api/*.mjs ligam as dependências reais.
import Anthropic from "@anthropic-ai/sdk";
import { PRECOS, corpoCheckout, podeUsarTeste, assinaturaAtiva, validarAssinaturaMP, processarNotificacao, cancelar } from "./assinatura.mjs";
import { MODELO, SISTEMA, SCHEMA, validarResposta, montarPrompt, consolidar } from "./correcao.mjs";
import { SISTEMA_ASSISTENTE, prepararConversa } from "./assistente.mjs";
import { json, lerJson, env, siteUrl, usuarioDaRequisicao, banco, bancoAssinaturas, cotasDe, consumirCotaDe, mercadoPago } from "./servidor.mjs";

export const TEMPO_LIMITE_IA_MS = 110_000;

/* Variável de ambiente ausente na Vercel: resposta clara (503) em vez de erro genérico. */
function faltaConfiguracao(e) {
  return e && /variável de ambiente (\w+) não configurada/.test(String(e.message))
    ? json({ erro: "Este recurso ainda não foi ativado no servidor. Tente mais tarde.", codigo: "configuracao" }, 503)
    : null;
}

export function depsReais() {
  let sql = null;
  return {
    usuario: (req) => usuarioDaRequisicao(req),
    get sql() { return (sql ||= banco()); },
    mp: () => mercadoPago(),
    ia: () => new Anthropic({ apiKey: env("ANTHROPIC_API_KEY"), timeout: TEMPO_LIMITE_IA_MS, maxRetries: 1 }),
    site: siteUrl(),
    segredoWebhook: () => env("MP_WEBHOOK_SECRET"),
  };
}

/* POST /api/mp-assinar — cria o checkout do Mercado Pago e devolve a URL de pagamento.
   Mensal: assinatura recorrente (cartão), com 7 dias grátis no OAB. Semestral/anual: Checkout Pro (Pix ou cartão). */
export async function assinar(req, d) {
  try {
    const user = await d.usuario(req);
    if (!user || !user.email) return json({ erro: "Entre na sua conta para assinar." }, 401);
    const { preco_id, teste } = await lerJson(req);
    const preco = PRECOS[preco_id];
    if (!preco) return json({ erro: "Plano inválido." }, 400);

    const db = bancoAssinaturas(d.sql);
    const atual = await db.buscar(user.id);
    if (assinaturaAtiva(atual) && atual.status !== "cancelada") {
      return json({ erro: "Você já tem uma assinatura ativa. Veja em Minha assinatura." }, 409);
    }
    const usarTeste = !!teste && "teste_dias" in preco && podeUsarTeste(atual);
    const mp = d.mp();
    const { caminho, corpo } = corpoCheckout({
      userId: user.id, email: user.email, precoId: preco_id, teste: usarTeste,
      siteUrl: d.site, webhookUrl: `${d.site}/api/mp-webhook`,
    });
    const r = await mp.post(caminho, corpo);
    const url = mp.sandbox ? (r.sandbox_init_point || r.init_point) : r.init_point;
    if (!url) throw new Error("Mercado Pago não devolveu o link de pagamento");

    if (preco.tipo === "recorrente" && !assinaturaAtiva(atual)) {
      await db.salvar({ user_id: user.id, plano: preco.plano, preco_id, tipo: "recorrente", status: "pendente",
        gateway: "mercadopago", gateway_id: String(r.id), teste_usado: !!(atual && atual.teste_usado), periodo_fim: atual ? atual.periodo_fim : null });
    }
    return json({ url, teste: usarTeste });
  } catch (e) {
    console.error("mp-assinar", e);
    const falta = faltaConfiguracao(e); if (falta) return falta;
    return json({ erro: "Não foi possível iniciar o pagamento agora. Tente novamente em instantes." }, 500);
  }
}

/* POST /api/mp-webhook — notificações do Mercado Pago, com validação da assinatura (x-signature).
   Idempotente: o estado é recalculado a partir do objeto oficial no Mercado Pago. */
export async function webhook(req, d) {
  const url = new URL(req.url);
  let segredo;
  try { segredo = d.segredoWebhook(); } catch (e) { console.error("mp-webhook", e); return faltaConfiguracao(e) || new Response("erro", { status: 500 }); }
  const corpo = await lerJson(req);
  const tipo = url.searchParams.get("type") ?? url.searchParams.get("topic") ?? corpo.type ?? corpo.topic;
  const dataId = url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? (corpo.data && corpo.data.id);
  const valida = await validarAssinaturaMP({
    xSignature: req.headers.get("x-signature"), xRequestId: req.headers.get("x-request-id"),
    dataId, segredo,
  });
  if (!valida) {
    console.warn("mp-webhook: assinatura inválida", { tipo, dataId });
    return new Response("assinatura inválida", { status: 401 });
  }
  try {
    const resultado = await processarNotificacao({ tipo, dataId }, { mp: d.mp(), db: bancoAssinaturas(d.sql) });
    console.log("mp-webhook", tipo, dataId, resultado);
    return json(resultado);
  } catch (e) {
    console.error("mp-webhook: erro", tipo, dataId, e);
    return new Response("erro ao processar", { status: 500 }); // o Mercado Pago tenta de novo
  }
}

/* POST /api/mp-cancelar — até 7 dias do primeiro pagamento: arrependimento (CDC, art. 49), com estorno.
   Depois: interrompe a renovação e o acesso continua até o fim do período pago. */
export async function cancelarAssinatura(req, d) {
  try {
    const user = await d.usuario(req);
    if (!user) return json({ erro: "Entre na sua conta." }, 401);
    const db = bancoAssinaturas(d.sql);
    const r = await cancelar(await db.buscar(user.id), { mp: d.mp(), db });
    if (r.erro) return json({ erro: r.erro }, 400);
    return json({ assinatura: r.linha, reembolso: r.reembolso });
  } catch (e) {
    console.error("mp-cancelar", e);
    const falta = faltaConfiguracao(e); if (falta) return falta;
    return json({ erro: "Não foi possível cancelar agora. Tente novamente ou fale com o suporte." }, 500);
  }
}

function erroDaIA(e) {
  if (e instanceof Anthropic.APIConnectionTimeoutError) return json({ erro: "A IA demorou mais do que o esperado. Tente de novo em instantes; sua cota não foi usada.", codigo: "tempo" }, 504);
  if (e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && (e.status ?? 0) >= 500)) {
    return json({ erro: "O serviço de IA está ocupado agora. Tente de novo em alguns minutos; sua cota não foi usada.", codigo: "ocupado" }, 503);
  }
  return null;
}

/* POST /api/corrigir-peca — corrige peça ou discursiva pelo espelho (plano OAB, 10 por mês). O espelho não sai do servidor. */
export async function corrigir(req, d) {
  try {
    const user = await d.usuario(req);
    if (!user) return json({ erro: "Entre na sua conta para usar a correção." }, 401);
    const { enunciado_id, resposta } = await lerJson(req);
    if (!enunciado_id) return json({ erro: "Escolha um enunciado." }, 400);

    const cotas = await cotasDe(d.sql, user.id);
    if (!cotas || cotas.plano !== "oab") return json({ erro: "A correção por IA faz parte do plano OAB.", codigo: "plano" }, 403);
    const uso = cotas.correcao_peca || { usado: 0, limite: 10 };
    if (uso.limite != null && uso.usado >= uso.limite) {
      return json({ erro: `Você já usou as ${uso.limite} correções deste mês. A cota renova no dia 1º.`, codigo: "limite" }, 429);
    }
    const [enunciado] = await d.sql.query("select * from public.pratica_enunciados where id = $1", [enunciado_id]);
    const [espelho] = await d.sql.query("select * from public.pratica_espelhos where enunciado_id = $1", [enunciado_id]);
    if (!enunciado || !espelho) return json({ erro: "Enunciado não encontrado." }, 404);
    enunciado.nota_maxima = Number(enunciado.nota_maxima);
    const invalida = validarResposta(resposta, enunciado.tipo);
    if (invalida) return json({ erro: invalida, codigo: "resposta" }, 422);

    let msg;
    try {
      msg = await d.ia().beta.messages.create({
        model: MODELO,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: SISTEMA,
        output_config: { effort: "high", format: { type: "json_schema", schema: SCHEMA } },
        messages: [{ role: "user", content: montarPrompt({ enunciado, espelho, resposta }) }],
      });
    } catch (e) {
      const r = erroDaIA(e); if (r) return r;
      throw e;
    }
    if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") {
      return json({ erro: "Não foi possível corrigir este texto agora. Revise a resposta e tente de novo; sua cota não foi usada.", codigo: "ia" }, 502);
    }
    const texto = msg.content.find((b) => b.type === "text");
    let saida;
    try { saida = JSON.parse(texto ? texto.text : ""); }
    catch { return json({ erro: "A correção veio incompleta. Tente de novo; sua cota não foi usada.", codigo: "ia" }, 502); }

    const resultado = consolidar(enunciado, espelho, saida, resposta);
    const consumo = await consumirCotaDe(d.sql, user.id, "correcao_peca");
    if (!consumo || !consumo.permitido) return json({ erro: "Você atingiu o limite de correções deste mês.", codigo: "limite" }, 429);
    const [salvo] = await d.sql.query(
      `insert into public.correcoes (user_id, enunciado_id, resposta, resultado, nota, nota_maxima, modelo)
       values ($1, $2, $3, $4, $5, $6, $7) returning id, created_at`,
      [user.id, enunciado_id, resposta, JSON.stringify(resultado), resultado.nota, resultado.nota_maxima, msg.model]);
    const criado = salvo.created_at instanceof Date ? salvo.created_at.toISOString() : salvo.created_at;
    return json({ ...resultado, id: salvo.id, created_at: criado, uso: { usado: consumo.usado, limite: consumo.limite } });
  } catch (e) {
    console.error("corrigir-peca", e);
    const falta = faltaConfiguracao(e); if (falta) return falta;
    return json({ erro: "Não foi possível corrigir agora. Tente novamente em instantes.", codigo: "erro" }, 500);
  }
}

/* POST /api/peca-assistant — conversa com o assistente de peças (conta necessária; limite diário por aluno). */
export async function assistente(req, d) {
  try {
    const user = await d.usuario(req);
    if (!user) return json({ erro: "Entre na sua conta para usar o assistente de IA." }, 401);
    const { mensagens, tipoPeca } = await lerJson(req);
    const conversa = prepararConversa(mensagens, tipoPeca);
    if (conversa.erro) return json({ erro: conversa.erro }, 400);

    const cotas = await cotasDe(d.sql, user.id);
    const uso = cotas && cotas.assistente_ia;
    if (uso && uso.limite != null && uso.usado >= uso.limite) {
      return json({ erro: `Você usou as ${uso.limite} mensagens do assistente de hoje. O limite renova amanhã.`, codigo: "limite" }, 429);
    }
    let msg;
    try {
      msg = await d.ia().messages.create({
        model: MODELO, max_tokens: 4000, system: SISTEMA_ASSISTENTE, messages: conversa.mensagens,
      });
    } catch (e) {
      const r = erroDaIA(e); if (r) return r;
      throw e;
    }
    const texto = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    if (!texto) return json({ erro: "O assistente não conseguiu responder. Reformule a pergunta.", codigo: "ia" }, 502);
    await consumirCotaDe(d.sql, user.id, "assistente_ia");
    return json({ content: [{ type: "text", text: texto }] });
  } catch (e) {
    console.error("peca-assistant", e);
    const falta = faltaConfiguracao(e); if (falta) return falta;
    return json({ erro: "Não foi possível falar com o assistente agora. Tente novamente em instantes." }, 500);
  }
}
