r"""Publica o conteúdo pago (questões, doutrinas, enunciados e espelhos da prática) no Neon.

Rode antes os build.py. No cmd do Windows:
    set NEON_SERVIDOR_URL=postgresql://lexunum_servidor:SENHA@ep-....neon.tech/neondb?sslmode=require
    python scripts\publicar_neon.py
    python scripts\publicar_neon.py --so questoes --remover-antigos

A connection string é a do papel lexunum_servidor (Neon > Connect, escolhendo esse papel). Não a coloque
no index.html nem no Git. Usa a API HTTP de SQL do Neon, só com a biblioteca padrão do Python.
"""
import argparse, json, os, sys, urllib.error, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from publicar_conteudo import FONTES, ler, literal

def conectar():
    url = os.environ.get("NEON_SERVIDOR_URL", "")
    if not url: sys.exit("Defina NEON_SERVIDOR_URL (veja o topo deste arquivo).")
    host = urllib.parse.urlparse(url).hostname
    def sql(query):
        req = urllib.request.Request(f"https://{host}/sql", method="POST",
            data=json.dumps({"query": query, "params": []}).encode(),
            headers={"Neon-Connection-String": url, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=180) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            sys.exit(f"Erro {e.code}: {e.read().decode()[:500]}")
    return sql

def publicar(tabelas, remover):
    sql = conectar()
    for t in tabelas:
        linhas, chave, colunas = ler(t)
        sets = ", ".join(f"{c} = excluded.{c}" for c in colunas if c not in chave.split(","))
        for i in range(0, len(linhas), 40):
            lote = linhas[i:i + 40]
            valores = ",\n".join("(" + ", ".join(literal(l[c], c) for c in colunas) + ")" for l in lote)
            sql(f"insert into public.{t} ({', '.join(colunas)}) values {valores} on conflict ({chave}) do update set {sets}, atualizado_em = now()")
        if remover and t in ("questoes", "pratica_enunciados"):
            ids = ",".join(literal(l["id"], "id") for l in linhas)
            sql(f"delete from public.{t} where id not in ({ids})")
        elif remover and t == "doutrinas":
            pares = ",".join(f"({literal(l['materia'], 'materia')},{l['ordem']})" for l in linhas)
            sql(f"delete from public.doutrinas where (materia, ordem) not in ({pares})")
        total = sql(f"select count(*) as n from public.{t}")["rows"][0]["n"]
        print(f"{t}: {len(linhas)} publicadas; {total} na tabela")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--so", choices=list(FONTES))
    ap.add_argument("--remover-antigos", action="store_true")
    a = ap.parse_args()
    publicar([a.so] if a.so else list(FONTES), a.remover_antigos)
