r"""Exporta o índice do acervo (leis + números de artigos) para o validador de questões.
Usa a Data API pública do Neon (token anônimo, só leitura) — não precisa de senha.
Uso (cmd):  python scripts\exportar_indice.py
Gera scripts/acervo_indice.json no formato {"leis":[{"codigo":..}], "dispositivos":[{"lei_codigo":..,"numero":..}]}"""
import json, os, urllib.request
API = "https://ep-fancy-water-b60a2f2t.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1"
AUTH = "https://ep-fancy-water-b60a2f2t.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth"
def get(url, tok=None):
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + tok} if tok else {})
    with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
tok = get(AUTH + "/token/anonymous")["token"]
leis = get(API + "/leis?select=codigo,nome&order=codigo", tok)
disp, off = [], 0
while True:
    lote = get(f"{API}/dispositivos?select=lei_codigo,numero&order=id&limit=500&offset={off}", tok)
    disp += lote; off += len(lote)
    if len(lote) < 500: break
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "acervo_indice.json")
json.dump({"leis": leis, "dispositivos": disp}, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(leis), "leis,", len(disp), "dispositivos ->", out)
