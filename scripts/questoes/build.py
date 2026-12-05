"""Gera o banco de questões.
- dados/questoes-gratis.json: amostra gratuita (2 por matéria), publicada no site.
- scripts/questoes/saida/questoes.json: banco completo, publicado no Supabase (tabela questoes) por
  scripts/publicar_supabase.py. O conteúdo pago não vai para o site.
Uso (cmd):  python scripts\\questoes\\build.py"""
import json, os, sys, importlib
from collections import Counter, defaultdict
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI); sys.path.insert(0, os.path.join(AQUI, ".."))
from conteudo import RAIZ, id_estavel, gravar_json, atualizar_contagens
from temas import TEMAS

MODS = ["etica", "constitucional_civil", "pc_penal", "ppenal_trabalho", "adm_trib_emp", "demais", "extras", "eleitoral_financeiro"]
POR_MATERIA_GRATIS = 2

originais = json.load(open(os.path.join(AQUI, "originais.json"), encoding="utf-8"))
questoes = [dict(q, origem="original") for q in originais["questoes"]] + [dict(q, origem="geral") for q in originais["geral"]]
for m in MODS:
    try:
        mod = importlib.import_module(m)
    except ModuleNotFoundError:
        continue
    questoes += [dict(q, origem=m) for q in mod.QUESTOES]

vistos = set()
for i, q in enumerate(questoes):
    q["id"] = id_estavel("q", q["enunciado"])
    assert q["id"] not in vistos, "enunciado duplicado: " + q["enunciado"][:80]
    vistos.add(q["id"])
    q.setdefault("nivel", "medio"); q.setdefault("refs", []); q.setdefault("explicacoes", [])
    q["ordem"] = i

# Tema (lista fechada por matéria; atribuição em temas_atribuidos.json)
TEMAS_Q = json.load(open(os.path.join(AQUI, "temas_atribuidos.json"), encoding="utf-8"))
sem_tema = [q for q in questoes if TEMAS_Q.get(q["id"]) not in TEMAS.get(q["materia"], [])]
if sem_tema:
    for q in sem_tema[:20]: print("sem tema válido:", q["id"], q["materia"], "|", q["enunciado"][:70])
    sys.exit(f"{len(sem_tema)} questões sem tema válido. Rode: python scripts/questoes/sugerir_temas.py e revise.")
for q in questoes: q["tema"] = TEMAS_Q[q["id"]]

# Amostra gratuita: por matéria, a primeira fácil e a primeira média (ou as primeiras disponíveis).
por_materia = defaultdict(list)
for q in questoes: por_materia[q["materia"]].append(q)
for lista in por_materia.values():
    escolhidas = []
    for nivel in ("facil", "medio", "dificil"):
        escolhidas += [q for q in lista if q["nivel"] == nivel][:1]
    for q in lista:
        if len(escolhidas) >= POR_MATERIA_GRATIS: break
        if q not in escolhidas: escolhidas.append(q)
    for q in escolhidas[:POR_MATERIA_GRATIS]: q["gratuita"] = True
for q in questoes: q["gratuita"] = bool(q.get("gratuita"))

CAMPOS = ["id", "materia", "tema", "nivel", "enunciado", "alternativas", "explicacoes", "correta", "comentario", "refs", "gratuita", "ordem"]
completo = [{k: q[k] for k in CAMPOS if k in q} for q in questoes]
amostra = [{k: q[k] for k in CAMPOS if k not in ("gratuita", "ordem") and k in q} for q in questoes if q["gratuita"]]

t1 = gravar_json(os.path.join(RAIZ, "dados", "questoes-gratis.json"), amostra)
t2 = gravar_json(os.path.join(AQUI, "saida", "questoes.json"), completo)
c = atualizar_contagens(questoes=len(completo), materias_questoes=len(por_materia), temas=TEMAS,
                        questoes_por_materia=dict(Counter(q["materia"] for q in completo)))
print(f"{len(completo)} questões ({len(por_materia)} matérias); amostra grátis: {len(amostra)} ({t1} bytes); completo: {t2} bytes")
print("por matéria:", dict(Counter(q["materia"] for q in completo)))
