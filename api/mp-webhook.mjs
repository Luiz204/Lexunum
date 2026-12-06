// POST /api/mp-webhook — lógica em api/_lib/rotas.mjs.
import { webhook, depsReais } from "./_lib/rotas.mjs";

export async function POST(req) { return webhook(req, depsReais()); }
export function GET() { return new Response("Método não permitido.", { status: 405 }); }
