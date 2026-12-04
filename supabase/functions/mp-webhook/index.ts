// Recebe as notificações do Mercado Pago, valida a assinatura (x-signature) e atualiza a tabela assinaturas.
// Idempotente: o estado é recalculado a partir do objeto oficial no Mercado Pago, e pagamentos só contam uma vez.
// Publicar com --no-verify-jwt (o Mercado Pago não envia token do Supabase).
import { validarAssinaturaMP, processarNotificacao } from "../_shared/assinatura.js";
import { env, mercadoPago, bancoAssinaturas } from "../_shared/servidor.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("método não permitido", { status: 405 });
  const url = new URL(req.url);
  const corpo = await req.json().catch(() => ({}));
  const tipo = url.searchParams.get("type") ?? url.searchParams.get("topic") ?? corpo.type ?? corpo.topic;
  const dataId = url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? corpo?.data?.id;

  const valida = await validarAssinaturaMP({
    xSignature: req.headers.get("x-signature"),
    xRequestId: req.headers.get("x-request-id"),
    dataId, segredo: env("MP_WEBHOOK_SECRET"),
  });
  if (!valida) {
    console.warn("mp-webhook: assinatura inválida", { tipo, dataId });
    return new Response("assinatura inválida", { status: 401 });
  }
  try {
    const resultado = await processarNotificacao({ tipo, dataId }, { mp: mercadoPago(), db: bancoAssinaturas() });
    console.log("mp-webhook", tipo, dataId, resultado);
    return new Response(JSON.stringify(resultado), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e) {
    console.error("mp-webhook: erro", tipo, dataId, e);
    return new Response("erro ao processar", { status: 500 }); // o Mercado Pago tenta de novo
  }
});
