import json, sys, re, importlib, collections, unicodedata
MODS = ["etica","constitucional_civil","pc_penal","ppenal_trabalho","adm_trib_emp","demais","extras","eleitoral_financeiro"]
d = json.load(open(sys.argv[1], encoding="utf-8"))
disp = {(x["lei_codigo"], x["numero"]) for x in d["dispositivos"]}
leis = {x["codigo"] for x in d["leis"]}
html = open(sys.argv[2], encoding="utf-8").read() if len(sys.argv) > 2 else ""
def norm(s): return re.sub(r"\W+"," ",unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()).strip()
existentes = {norm(m)[:80] for m in re.findall(r'enunciado:\s*"([^"]+)"', html)}
todas=[]; erros=[]
for m in MODS:
    for q in importlib.import_module(m).QUESTOES:
        q["_mod"]=m; todas.append(q)
vistos=set()
for q in todas:
    e=q["enunciado"][:60]
    if len(q["alternativas"])!=4 or len(q["explicacoes"])!=4: erros.append(("4alt",e))
    if not 0<=q["correta"]<=3: erros.append(("correta",e))
    if not q["explicacoes"][q["correta"]].startswith("Correta"): erros.append(("gabarito≠Correta",e))
    for i,x in enumerate(q["explicacoes"]):
        if i!=q["correta"] and not x.startswith("Errada"): erros.append(("expl",e,x[:40]))
    k=norm(q["enunciado"])[:80]+"|"+norm(q["alternativas"][q["correta"]])[:40]
    if k in vistos: erros.append(("dup",e))
    vistos.add(k)
    if norm(q["enunciado"])[:80] in existentes and len(norm(q["enunciado"]))>50: erros.append(("dup-existente",e))
    for r in q["refs"]:
        lei,num=r.split(":")
        if lei not in leis: erros.append(("lei?",r,e))
        elif (lei,num) not in disp: erros.append(("art?",r,e))
# Tema obrigatório (2.3): toda questão, inclusive as originais, precisa de tema da lista fechada da matéria
import os, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from temas import TEMAS
AQUI_V = os.path.dirname(os.path.abspath(__file__))
TEMAS_Q = json.load(open(os.path.join(AQUI_V, "temas_atribuidos.json"), encoding="utf-8"))
orig = json.load(open(os.path.join(AQUI_V, "originais.json"), encoding="utf-8"))
def id_q(enun): return "q-" + hashlib.sha1(norm(enun).encode()).hexdigest()[:12]
for q in todas + orig["questoes"] + orig["geral"]:
    t = TEMAS_Q.get(id_q(q["enunciado"]))
    if t is None: erros.append(("tema?", q["enunciado"][:60]))
    elif t not in TEMAS.get(q["materia"], []): erros.append(("tema fora da lista", t, q["materia"], q["enunciado"][:50]))
print(len(todas), collections.Counter(q["materia"] for q in todas))
print(collections.Counter(q["nivel"] for q in todas))
for x in erros: print(x)
