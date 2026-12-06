// POST /api/mp-cancelar — lógica em api/_lib/rotas.mjs.
import { cancelarAssinatura, depsReais } from "./_lib/rotas.mjs";

export async function POST(req) { return cancelarAssinatura(req, depsReais()); }
export function GET() { return new Response("Método não permitido.", { status: 405 }); }
