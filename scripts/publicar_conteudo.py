r"""Publica o conteúdo pago (questões e doutrinas) nas tabelas do Supabase.

Rode antes os build.py (eles geram scripts/*/saida/*.json). Duas formas de publicar:

1) Direto pela API (recomendado). No cmd do Windows:
     set SUPABASE_URL=https://xqlloqquxwyrrkeduzkx.supabase.co
     set SUPABASE_SERVICE_ROLE_KEY=cole-aqui-a-chave-service_role
     python scripts\publicar_conteudo.py
   A chave service_role fica em Supabase > Project Settings > API Keys. Nunca coloque essa chave no
   index.html nem no Git: ela ignora as regras de acesso (RLS).

2) Gerando um arquivo SQL para colar no SQL Editor do Supabase:
     python scripts\publicar_conteudo.py --sql conteudo.sql

Opções: --so questoes | doutrinas | pratica_enunciados | pratica_espelhos ; --remover-antigos (apaga linhas que não existem mais no build).
"""
import argparse, json, os, sys, urllib.error, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTES = {
    "questoes": (os.path.join(AQUI, "questoes", "saida", "questoes.json"), "id",
                 ["id", "materia", "tema", "nivel", "enunciado", "alternativas", "explicacoes", "correta", "comentario", "refs", "gratuita", "ordem"]),
    "doutrinas": (os.path.join(AQUI, "doutrinas", "saida", "doutrinas.json"), "materia,ordem",
                  ["materia", "ordem", "titulo", "dados", "gratuita"]),
    # prática de 2ª fase (gerada por scripts/pratica/build.py); os espelhos dependem dos enunciados
    "pratica_enunciados": (os.path.join(AQUI, "pratica", "saida", "pratica.json#enunciados"), "id",
                           ["id", "tipo", "area", "titulo", "peca", "enunciado", "nota_maxima", "ordem"]),
    "pratica_espelhos": (os.path.join(AQUI, "pratica", "saida", "pratica.json#espelhos"), "enunciado_id",
                         ["enunciado_id", "itens"]),
}
JSONB = {"alternativas", "explicacoes", "dados", "itens"}
ARRAYS = {"refs"}


def ler(tabela):
    caminho, chave, colunas = FONTES[tabela]
    caminho, _, parte = caminho.partition("#")
    if not os.path.exists(caminho):
        pasta = os.path.basename(os.path.dirname(os.path.dirname(caminho)))
        sys.exit(f"Arquivo {caminho} não existe. Rode antes: python scripts\\{pasta}\\build.py")
    linhas = json.load(open(caminho, encoding="utf-8"))
    if parte:
        linhas = linhas[parte]
    return [{c: l.get(c) for c in colunas} for l in linhas], chave, colunas


def literal(v, coluna):
    if v is None: return "null"
    if coluna in JSONB: return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    if coluna in ARRAYS: return "array[" + ",".join("'" + str(x).replace("'", "''") + "'" for x in v) + "]::text[]"
    if isinstance(v, bool): return "true" if v else "false"
    if isinstance(v, (int, float)): return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def gerar_sql(tabelas, arquivo, remover):
    with open(arquivo, "w", encoding="utf-8", newline="\n") as f:
        f.write("-- Gerado por scripts/publicar_supabase.py. Cole no SQL Editor do Supabase e execute.\nbegin;\n")
        for t in tabelas:
            linhas, chave, colunas = ler(t)
            sets = ", ".join(f"{c} = excluded.{c}" for c in colunas if c not in chave.split(","))
            for i in range(0, len(linhas), 100):
                lote = linhas[i:i + 100]
                valores = ",\n".join("(" + ", ".join(literal(l[c], c) for c in colunas) + ")" for l in lote)
                f.write(f"insert into public.{t} ({', '.join(colunas)}) values\n{valores}\n"
                        f"on conflict ({chave}) do update set {sets}, atualizado_em = now();\n")
            if remover:
                if t in ("questoes", "pratica_enunciados"):
                    ids = ",".join(literal(l["id"], "id") for l in linhas)
                    f.write(f"delete from public.{t} where id not in ({ids});\n")
                elif t == "doutrinas":
                    pares = ",".join(f"({literal(l['materia'], 'materia')},{l['ordem']})" for l in linhas)
                    f.write(f"delete from public.doutrinas where (materia, ordem) not in ({pares});\n")
            print(f"{t}: {len(linhas)} linhas")
        f.write("commit;\n")
    print("SQL gravado em", arquivo)


def publicar_api(tabelas, remover):
    url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    chave_api = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
    if not url or not chave_api:
        sys.exit("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (veja o topo deste arquivo) ou use --sql.")
    cab = {"apikey": chave_api, "Authorization": "Bearer " + chave_api, "Content-Type": "application/json"}

    def req(metodo, caminho, corpo=None, extra=None):
        r = urllib.request.Request(url + "/rest/v1/" + caminho, method=metodo, headers={**cab, **(extra or {})},
                                   data=None if corpo is None else json.dumps(corpo, ensure_ascii=False).encode())
        try:
            with urllib.request.urlopen(r, timeout=120) as resp:
                t = resp.read().decode()
                return json.loads(t) if t else None
        except urllib.error.HTTPError as e:
            sys.exit(f"Erro {e.code} em {metodo} {caminho}: {e.read().decode()[:500]}")

    for t in tabelas:
        linhas, chave, _ = ler(t)
        for i in range(0, len(linhas), 200):
            req("POST", f"{t}?on_conflict={chave}", linhas[i:i + 200], {"Prefer": "resolution=merge-duplicates,return=minimal"})
        if remover:
            existentes = req("GET", f"{t}?select={chave}")
            novos = {tuple(str(l[c]) for c in chave.split(",")) for l in linhas}
            for e in existentes:
                k = tuple(str(e[c]) for c in chave.split(","))
                if k not in novos:
                    filtro = "&".join(f"{c}=eq.{urllib.request.quote(str(e[c]))}" for c in chave.split(","))
                    req("DELETE", f"{t}?{filtro}")
        print(f"{t}: {len(linhas)} linhas publicadas")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--so", choices=list(FONTES))
    ap.add_argument("--sql", metavar="ARQUIVO")
    ap.add_argument("--remover-antigos", action="store_true")
    a = ap.parse_args()
    tabelas = [a.so] if a.so else list(FONTES)
    gerar_sql(tabelas, a.sql, a.remover_antigos) if a.sql else publicar_api(tabelas, a.remover_antigos)
