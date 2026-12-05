r"""Sugere o tema das questões que ainda não têm tema em temas_atribuidos.json.
Uso (cmd):  python scripts\questoes\build.py
            python scripts\questoes\sugerir_temas.py [--listar MATÉRIA]
Não altera temas já atribuídos. Revise as sugestões marcadas como 'revisar'."""
import json, os, re, sys, unicodedata
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from temas import TEMAS, R
ARQ = os.path.join(AQUI, "temas_atribuidos.json")

def norm(s): return unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
def ref_casa(ref, regra):
    lei, num = ref.split(":"); rlei, rnum = regra.split(":")
    if lei != rlei: return False
    if "-" in rnum and rnum.split("-")[0].isdigit() and rnum.split("-")[1].isdigit():
        a, b = map(int, rnum.split("-")); n = int(re.match(r"\d+", num).group()) if re.match(r"\d+", num) else -1
        return a <= n <= b
    return num == rnum
def sugerir(q):
    regras = R.get(q["materia"], [])
    enun = norm(q["enunciado"]); resto = norm(" ".join([q.get("comentario") or "", q["alternativas"][q["correta"]]]))
    placar = []
    for ordem, (tema, palavras, refs) in enumerate(regras):
        p = sum(2 for w in palavras if norm(w) in enun) + sum(1 for w in palavras if norm(w) in resto)
        p += sum(3 for r in q.get("refs") or [] for rr in refs if ref_casa(r, rr))
        placar.append((p, -ordem, tema))
    placar.sort(reverse=True)
    if not placar: return None, 0, 0
    melhor = placar[0]; segundo = placar[1][0] if len(placar) > 1 else 0
    return melhor[2], melhor[0], segundo

questoes = json.load(open(os.path.join(AQUI, "saida", "questoes.json"), encoding="utf-8"))
atribuidos = json.load(open(ARQ, encoding="utf-8")) if os.path.exists(ARQ) else {}
novos, revisar = 0, []
for q in questoes:
    if q["id"] in atribuidos: continue
    tema, p, s = sugerir(q)
    if tema is None: revisar.append((q, "sem regras")); continue
    atribuidos[q["id"]] = tema; novos += 1
    if p == 0 or p == s: revisar.append((q, f"confiança baixa ({p} x {s})"))
json.dump(dict(sorted(atribuidos.items())), open(ARQ, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"{novos} temas sugeridos; {len(revisar)} para revisar")
filtro = sys.argv[sys.argv.index("--listar") + 1] if "--listar" in sys.argv else None
for q in questoes:
    if filtro and q["materia"] != filtro: continue
    if filtro: print(f'{q["id"]} | {atribuidos.get(q["id"])} | {q["enunciado"][:95]}')
