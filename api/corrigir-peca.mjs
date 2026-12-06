// POST /api/corrigir-peca — lógica em api/_lib/rotas.mjs.
import { corrigir, depsReais } from "./_lib/rotas.mjs";

export async function POST(req) { return corrigir(req, depsReais()); }
export function GET() { return new Response("Método não permitido.", { status: 405 }); }
