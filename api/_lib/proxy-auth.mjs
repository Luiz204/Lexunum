// Proxy do Neon Auth no domínio do site (/api/auth/...).
// Sem ele, o cookie de sessão ficaria no domínio do Neon (cookie de terceiros), que o Safari e outros navegadores
// bloqueiam. Passando pelo site, o cookie é do próprio lexunum.vercel.app. Mesmo desenho do proxy do SDK do Neon.
import { NEON_AUTH_PADRAO, siteUrl } from "./servidor.mjs";

export const PREFIXO_COOKIE = "__Secure-neon-auth";
export const ROTAS = new Set([
  "get-session", "sign-in/email", "sign-up/email", "sign-in/social", "sign-out",
  "email-otp/verify-email", "email-otp/send-verification-otp", "forget-password/email-otp", "email-otp/reset-password",
]);
const CABECALHOS_IDA = ["user-agent", "content-type", "accept-language"];
const CABECALHOS_VOLTA = ["content-type", "set-auth-jwt"];

/* Só os cookies do Neon Auth seguem para o Neon. */
export function cookiesDoNeon(cabecalho) {
  return String(cabecalho || "").split(";").map((c) => c.trim()).filter((c) => c.startsWith(PREFIXO_COOKIE)).join("; ");
}
/* Cookie devolvido pelo Neon passa a ser do site: sem Domain e sem Partitioned, SameSite=Lax, Secure. */
export function cookieDoSite(setCookie) {
  const partes = setCookie.split(";").map((p) => p.trim()).filter(Boolean);
  const [par, ...atributos] = partes;
  const mantidos = atributos.filter((a) => !/^(domain|partitioned|samesite|secure)\b/i.test(a));
  return [par, ...mantidos, "Secure", "SameSite=Lax"].join("; ");
}

export async function proxyAuth(req, { base = process.env.NEON_AUTH_BASE_URL || NEON_AUTH_PADRAO, buscar = fetch } = {}) {
  const url = new URL(req.url);
  const caminho = (url.searchParams.get("caminho") || url.pathname.replace(/^\/api\/auth\/?/, "")).replace(/^\/+|\/+$/g, "");
  url.searchParams.delete("caminho");
  if (!ROTAS.has(caminho)) return new Response(JSON.stringify({ code: "NOT_FOUND", message: "Rota de conta inexistente." }), { status: 404, headers: { "Content-Type": "application/json" } });

  const ida = new Headers();
  for (const h of CABECALHOS_IDA) { const v = req.headers.get(h); if (v) ida.set(h, v); }
  ida.set("Origin", req.headers.get("origin") || siteUrl());
  const cookies = cookiesDoNeon(req.headers.get("cookie"));
  if (cookies) ida.set("Cookie", cookies);
  ida.set("x-neon-auth-middleware", "true");
  const ip = req.headers.get("x-forwarded-for");
  if (ip) ida.set("x-forwarded-for", ip);

  let r;
  try {
    r = await buscar(`${base}/${caminho}${url.search}`, {
      method: req.method, headers: ida, redirect: "manual",
      body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.text(),
    });
  } catch (e) {
    console.error("auth proxy", caminho, e);
    return new Response(JSON.stringify({ code: "NETWORK_ERROR", message: "Failed to fetch" }), { status: 502, headers: { "Content-Type": "application/json" } });
  }
  const volta = new Headers({ "Cache-Control": "no-store" });
  for (const h of CABECALHOS_VOLTA) { const v = r.headers.get(h); if (v) volta.set(h, v); }
  for (const c of r.headers.getSetCookie ? r.headers.getSetCookie() : []) volta.append("Set-Cookie", cookieDoSite(c));
  return new Response(await r.arrayBuffer(), { status: r.status, headers: volta });
}
