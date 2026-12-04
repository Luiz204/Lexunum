"""Gera o banco ampliado de questões e o embute em index.html (#questoesData).
Uso: python scripts/questoes/build.py"""
import json, os, re, sys, importlib
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
MODS = ["etica", "constitucional_civil", "pc_penal", "ppenal_trabalho", "adm_trib_emp", "demais", "extras"]
questoes = []
for m in MODS:
    questoes += importlib.import_module(m).QUESTOES
idx = os.path.join(AQUI, "..", "..", "index.html")
html = open(idx, encoding="utf-8").read()
bloco = json.dumps(questoes, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
novo, n = re.subn(r'(<script type="application/json" id="questoesData">).*?(</script>)',
                  lambda mm: mm.group(1) + bloco + mm.group(2), html, count=1, flags=re.S)
assert n == 1, "marcador questoesData não encontrado"
open(idx, "w", encoding="utf-8").write(novo)
print(len(questoes), "questões embutidas,", len(bloco), "bytes")
