// POST /api/peca-assistant — lógica em api/_lib/rotas.mjs.
import { assistente, depsReais } from "./_lib/rotas.mjs";

export async function POST(req) { return assistente(req, depsReais()); }
export function GET() { return new Response("Método não permitido.", { status: 405 }); }
