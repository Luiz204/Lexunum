r"""Valida e gera os enunciados e espelhos da prática de 2ª fase.
Uso (cmd):  python scripts\pratica\build.py
Confere: soma dos itens (peça 5,00; discursiva 1,25), artigos citados no acervo
(scripts/acervo_indice.json), pelo menos 3 enunciados por área e um espelho para cada discursiva.
Gera scripts/pratica/saida/pratica.json, publicado no Supabase por scripts/publicar_supabase.py."""
import json, os, re, sys
from collections import Counter
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI); sys.path.insert(0, os.path.join(AQUI, ".."))
from conteudo import RAIZ, gravar_json, atualizar_contagens
import enunciados as E

AREAS = ["Civil", "Penal", "Trabalho", "Tributário", "Administrativo", "Constitucional", "Empresarial"]
indice = json.load(open(os.path.join(RAIZ, "scripts", "acervo_indice.json"), encoding="utf-8"))
artigos = {(d["lei_codigo"], d["numero"]) for d in indice["dispositivos"]}
html = open(os.path.join(RAIZ, "index.html"), encoding="utf-8").read()
bloco = html[html.index("const QUESTOES_DISCURSIVAS = ["):]
bloco = bloco[:bloco.index("\n];")]
disc_html = [(m, e) for m, e in zip(re.findall(r'materia:"([^"]+)"', bloco), re.findall(r'enunciado:"([^"]+)"', bloco))]

erros = []
def checar(x, total):
    soma = sum(i["pontos"] for i in x["itens"])
    if soma != total: erros.append(f"{x['id']}: itens somam {soma}, esperado {total}")
    for i in x["itens"]:
        if not i["descricao"].strip(): erros.append(f"{x['id']}/{i['id']}: sem descrição")
        for r in i["refs"]:
            lei, num = r.split(":")
            if (lei, num) not in artigos: erros.append(f"{x['id']}/{i['id']}: artigo {r} não existe no acervo")

ids = [p["id"] for p in E.PECAS] + [d["id"] for d in E.DISCURSIVAS]
for k, n in Counter(ids).items():
    if n > 1: erros.append(f"id repetido: {k}")
for p in E.PECAS:
    if p["area"] not in AREAS: erros.append(f"{p['id']}: área desconhecida {p['area']}")
    if len(p["enunciado"]) < 200: erros.append(f"{p['id']}: enunciado curto")
    checar(p, 500)
for a, n in Counter(p["area"] for p in E.PECAS).items():
    if n < 3: erros.append(f"área {a} tem só {n} enunciados")
for a in AREAS:
    if a not in {p["area"] for p in E.PECAS}: erros.append(f"área {a} sem enunciados")
if len(E.DISCURSIVAS) != len(disc_html):
    erros.append(f"{len(disc_html)} discursivas no index.html, {len(E.DISCURSIVAS)} espelhos")
for k, d in enumerate(E.DISCURSIVAS):
    checar(d, 125)
    if k < len(disc_html) and d["area"] != disc_html[k][0]:
        erros.append(f"{d['id']}: matéria {d['area']} não bate com a discursiva {k} ({disc_html[k][0]})")

if erros:
    print("\n".join(erros)); sys.exit(1)

enun, esp = [], []
for ordem, p in enumerate(E.PECAS):
    enun.append({"id": p["id"], "tipo": "peca", "area": p["area"], "titulo": p["titulo"], "peca": p["peca"],
                 "enunciado": p["enunciado"], "nota_maxima": p["nota_maxima"], "ordem": ordem})
    esp.append({"enunciado_id": p["id"], "itens": p["itens"]})
for k, d in enumerate(E.DISCURSIVAS):
    enun.append({"id": d["id"], "tipo": "discursiva", "area": d["area"], "titulo": f"Discursiva {k+1}", "peca": None,
                 "enunciado": disc_html[k][1], "nota_maxima": d["nota_maxima"], "ordem": 1000 + k})
    esp.append({"enunciado_id": d["id"], "itens": d["itens"]})
gravar_json(os.path.join(AQUI, "saida", "pratica.json"), {"enunciados": enun, "espelhos": esp})
atualizar_contagens(pratica=len(E.PECAS))
print(f"{len(E.PECAS)} peças em {len(set(p['area'] for p in E.PECAS))} áreas e {len(E.DISCURSIVAS)} espelhos de discursivas; sem erros")
