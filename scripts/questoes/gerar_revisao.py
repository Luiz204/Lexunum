r"""Gera scripts/questoes/revisao.csv para o revisor jurídico.
Inclui todas as questões autorais (as do banco ampliado e as originais), com matéria, nível, enunciado,
gabarito, comentário e refs, e destaca as que citam entendimento do STF, STJ ou TST.
Uso (cmd):  python scripts\questoes\build.py   (gera saida\questoes.json)
            python scripts\questoes\gerar_revisao.py
O CSV usa ponto e vírgula e UTF-8 com BOM, para abrir direto no Excel em português."""
import csv, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
questoes = json.load(open(os.path.join(AQUI, "saida", "questoes.json"), encoding="utf-8"))

PADROES = {
    "STF": r"\bSTF\b|Supremo Tribunal Federal|S[úu]mula Vinculante|\bSV\s*\d|\bADI\b|\bADPF\b|\bADC\b|\bRE\s+\d|Repercuss[ãa]o geral|Tema\s+\d+\s*\(?STF",
    "STJ": r"\bSTJ\b|Superior Tribunal de Justi[çc]a|\bREsp\b|\bHC\s+\d|repetitivo|Tema\s+\d+\s*\(?STJ",
    "TST": r"\bTST\b|Tribunal Superior do Trabalho|\bOJ\b|Orienta[çc][ãa]o Jurisprudencial",
}
SUMULA_SOLTA = r"S[úu]mula\s+\d+(?!\s*(do|da)\s+(STF|STJ|TST))"

def tribunais(q):
    texto = " ".join([q["enunciado"], q.get("comentario") or ""] + list(q.get("explicacoes") or []))
    achados = [t for t, p in PADROES.items() if re.search(p, texto, flags=re.I if t != "TST" else 0)]
    if not achados and re.search(SUMULA_SOLTA, texto):
        achados.append("súmula (conferir tribunal)")
    return achados

saida = os.path.join(AQUI, "revisao.csv")
with open(saida, "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f, delimiter=";", quoting=csv.QUOTE_MINIMAL)
    w.writerow(["id", "destaque_jurisprudencia", "tribunais_citados", "materia", "nivel", "enunciado",
                "alternativa_A", "alternativa_B", "alternativa_C", "alternativa_D", "gabarito", "comentario",
                "refs", "status_revisao", "observacoes_do_revisor"])
    n_dest = 0
    for q in sorted(questoes, key=lambda q: (q["materia"], q.get("ordem", 0))):
        t = tribunais(q)
        n_dest += bool(t)
        alt = q["alternativas"]
        w.writerow([q["id"], "SIM" if t else "", ", ".join(t), q["materia"], q["nivel"], q["enunciado"],
                    *alt, "ABCD"[q["correta"]] + ") " + alt[q["correta"]], q.get("comentario") or "",
                    ", ".join(q.get("refs") or []), "", ""])
print(f"{len(questoes)} questões em {saida}; {n_dest} citam entendimento de tribunal (STF/STJ/TST)")
