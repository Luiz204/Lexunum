// 1.10 — revisao.csv para o revisor jurídico.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { RAIZ } = require("./helpers");

test("revisao.csv tem todas as questões autorais, colunas pedidas e destaque de STF/STJ/TST", () => {
  execFileSync("python", [path.join("scripts", "questoes", "gerar_revisao.py")], { cwd: RAIZ });
  const bruto = fs.readFileSync(path.join(RAIZ, "scripts", "questoes", "revisao.csv"), "utf8");
  assert.ok(bruto.charCodeAt(0) === 0xfeff, "UTF-8 com BOM (Excel)");
  const cab = bruto.slice(1).split(/\r?\n/)[0].split(";");
  for (const c of ["materia", "nivel", "enunciado", "gabarito", "comentario", "refs", "destaque_jurisprudencia", "tribunais_citados", "status_revisao"]) assert.ok(cab.includes(c), c);
  const total = JSON.parse(fs.readFileSync(path.join(RAIZ, "scripts", "questoes", "saida", "questoes.json"), "utf8")).length;
  const ids = bruto.match(/^q-[0-9a-f]{12};/gm) || [];
  assert.strictEqual(ids.length, total);
  const linhaSV18 = bruto.split(/\r?\n/).find((l) => l.includes("Maria é casada com o Prefeito"));
  assert.match(linhaSV18, /;SIM;STF;/);
});
