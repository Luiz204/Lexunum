// Cria o checkout do Mercado Pago para o usuário logado e devolve a URL de pagamento.
// Mensal: assinatura recorrente (cartão), com 7 dias grátis no OAB. Semestral/anual: Checkout Pro (Pix ou cartão).
import { PRECOS, corpoCheckout, podeUsarTeste, assinaturaAtiva } from "../_shared/assinatura.js";
import { cors, json, env, siteUrl, usuarioDaRequisicao, mercadoPago, bancoAssinaturas } from "../_shared/servidor.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "Método não permitido." }, 405);
  try {
    const user = await usuarioDaRequisicao(req);
    if (!user || !user.email) return json({ erro: "Entre na sua conta para assinar." }, 401);
    const { preco_id, teste } = await req.json().catch(() => ({}));
    const preco = PRECOS[preco_id as keyof typeof PRECOS];
    if (!preco) return json({ erro: "Plano inválido." }, 400);

    const db = bancoAssinaturas();
    const atual = await db.buscar(user.id);
    if (assinaturaAtiva(atual) && atual.status !== "cancelada") {
      return json({ erro: "Você já tem uma assinatura ativa. Veja em Minha assinatura." }, 409);
    }
    const usarTeste = !!teste && "teste_dias" in preco && podeUsarTeste(atual);

    const mp = mercadoPago();
    const { caminho, corpo } = corpoCheckout({
      userId: user.id, email: user.email, precoId: preco_id, teste: usarTeste,
      siteUrl: siteUrl(), webhookUrl: `${env("SUPABASE_URL")}/functions/v1/mp-webhook`,
    });
    const r = await mp.post(caminho, corpo);
    const url = mp.sandbox ? (r.sandbox_init_point || r.init_point) : r.init_point;
    if (!url) throw new Error("Mercado Pago não devolveu o link de pagamento");

    if (preco.tipo === "recorrente" && !assinaturaAtiva(atual)) {
      await db.salvar({ user_id: user.id, plano: preco.plano, preco_id, tipo: "recorrente", status: "pendente",
        gateway: "mercadopago", gateway_id: String(r.id), teste_usado: !!(atual && atual.teste_usado), periodo_fim: atual?.periodo_fim ?? null });
    }
    return json({ url, teste: usarTeste });
  } catch (e) {
    console.error("mp-assinar", e);
    return json({ erro: "Não foi possível iniciar o pagamento agora. Tente novamente em instantes." }, 500);
  }
});
