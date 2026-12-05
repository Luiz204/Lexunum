// Corrige uma peça ou discursiva com base no espelho de correção (plano OAB, 10 por mês).
// Segredos: ANTHROPIC_API_KEY (npx supabase secrets set ...). O espelho nunca sai do servidor.
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { MODELO, SISTEMA, SCHEMA, validarResposta, montarPrompt, consolidar } from "../_shared/correcao.js";
import { cors, json, env, admin, usuarioDaRequisicao } from "../_shared/servidor.ts";

const TEMPO_LIMITE_MS = 110_000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "Método não permitido." }, 405);
  try {
    const user = await usuarioDaRequisicao(req);
    if (!user) return json({ erro: "Entre na sua conta para usar a correção." }, 401);
    const { enunciado_id, resposta } = await req.json().catch(() => ({}));
    if (!enunciado_id) return json({ erro: "Escolha um enunciado." }, 400);

    // Cliente com o token do aluno: plano e cotas são calculados pelas funções do banco (auth.uid()).
    const doAluno = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      auth: { persistSession: false },
    });
    const { data: cotas, error: erroCotas } = await doAluno.rpc("minhas_cotas");
    if (erroCotas) throw erroCotas;
    if (cotas?.plano !== "oab") return json({ erro: "A correção por IA faz parte do plano OAB.", codigo: "plano" }, 403);
    const uso = cotas.correcao_peca ?? { usado: 0, limite: 10 };
    if (uso.limite != null && uso.usado >= uso.limite) {
      return json({ erro: `Você já usou as ${uso.limite} correções deste mês. A cota renova no dia 1º.`, codigo: "limite" }, 429);
    }

    const db = admin();
    const { data: enunciado } = await db.from("pratica_enunciados").select("*").eq("id", enunciado_id).maybeSingle();
    const { data: espelho } = await db.from("pratica_espelhos").select("*").eq("enunciado_id", enunciado_id).maybeSingle();
    if (!enunciado || !espelho) return json({ erro: "Enunciado não encontrado." }, 404);
    const invalida = validarResposta(resposta, enunciado.tipo);
    if (invalida) return json({ erro: invalida, codigo: "resposta" }, 422);

    const anthropic = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY"), timeout: TEMPO_LIMITE_MS, maxRetries: 1 });
    let msg;
    try {
      msg = await anthropic.beta.messages.create({
        model: MODELO,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: SISTEMA,
        output_config: { effort: "high", format: { type: "json_schema", schema: SCHEMA } },
        messages: [{ role: "user", content: montarPrompt({ enunciado, espelho, resposta }) }],
      });
    } catch (e) {
      if (e instanceof Anthropic.APIConnectionTimeoutError) {
        return json({ erro: "A correção demorou mais do que o esperado. Tente de novo em instantes; sua cota não foi usada.", codigo: "tempo" }, 504);
      }
      if (e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && (e.status ?? 0) >= 500)) {
        return json({ erro: "O serviço de correção está ocupado agora. Tente de novo em alguns minutos; sua cota não foi usada.", codigo: "ocupado" }, 503);
      }
      throw e;
    }
    if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") {
      return json({ erro: "Não foi possível corrigir este texto agora. Revise a resposta e tente de novo; sua cota não foi usada.", codigo: "ia" }, 502);
    }
    const texto = msg.content.find((b) => b.type === "text");
    let saida;
    try { saida = JSON.parse(texto && "text" in texto ? texto.text : ""); }
    catch { return json({ erro: "A correção veio incompleta. Tente de novo; sua cota não foi usada.", codigo: "ia" }, 502); }

    const resultado = consolidar(enunciado, espelho, saida, resposta);
    const { data: consumo, error: erroConsumo } = await doAluno.rpc("consumir_cota", { p_recurso: "correcao_peca" });
    if (erroConsumo) throw erroConsumo;
    if (!consumo?.permitido) return json({ erro: "Você atingiu o limite de correções deste mês.", codigo: "limite" }, 429);

    const { data: salvo, error: erroSalvar } = await db.from("correcoes").insert({
      user_id: user.id, enunciado_id, resposta, resultado, nota: resultado.nota, nota_maxima: resultado.nota_maxima, modelo: msg.model,
    }).select("id, created_at").single();
    if (erroSalvar) throw erroSalvar;

    return json({ ...resultado, id: salvo.id, created_at: salvo.created_at, uso: { usado: consumo.usado, limite: consumo.limite } });
  } catch (e) {
    console.error("corrigir-peca", e);
    return json({ erro: "Não foi possível corrigir agora. Tente novamente em instantes.", codigo: "erro" }, 500);
  }
});
