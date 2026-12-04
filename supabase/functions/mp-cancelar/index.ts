// Cancela a assinatura do usuário logado.
// Até 7 dias do primeiro pagamento: arrependimento (CDC, art. 49), com estorno e fim imediato do acesso.
// Depois: interrompe a renovação e o acesso continua até o fim do período pago.
import { cancelar } from "../_shared/assinatura.js";
import { cors, json, usuarioDaRequisicao, mercadoPago, bancoAssinaturas } from "../_shared/servidor.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "Método não permitido." }, 405);
  try {
    const user = await usuarioDaRequisicao(req);
    if (!user) return json({ erro: "Entre na sua conta." }, 401);
    const db = bancoAssinaturas();
    const r = await cancelar(await db.buscar(user.id), { mp: mercadoPago(), db });
    if (r.erro) return json({ erro: r.erro }, 400);
    return json({ assinatura: r.linha, reembolso: r.reembolso });
  } catch (e) {
    console.error("mp-cancelar", e);
    return json({ erro: "Não foi possível cancelar agora. Tente novamente ou fale com o suporte." }, 500);
  }
});
