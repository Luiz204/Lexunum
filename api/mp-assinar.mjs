// POST /api/mp-assinar — lógica em api/_lib/rotas.mjs.
import { assinar, depsReais } from "./_lib/rotas.mjs";

export async function POST(req) { return assinar(req, depsReais()); }
export function GET() { return new Response("Método não permitido.", { status: 405 }); }
