// /api/auth/<rota> — proxy do Neon Auth no domínio do site (ver api/_lib/proxy-auth.mjs e o rewrite em vercel.json).
import { proxyAuth } from "./_lib/proxy-auth.mjs";

export function GET(req) { return proxyAuth(req); }
export function POST(req) { return proxyAuth(req); }
