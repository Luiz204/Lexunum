// 1.7 — Direito Eleitoral e Direito Financeiro: questões, doutrinas, matérias e validador.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { carregarApp, estabilizar, clicar, ir, texto, RAIZ } = require("./helpers");

const completo = () => JSON.parse(fs.readFileSync(path.join(RAIZ, "scripts", "questoes", "saida", "questoes.json"), "utf8"));

for (const materia of ["Direito Eleitoral", "Direito Financeiro"]) {
  test(`${materia}: ao menos 24 questões autorais, com mistura de níveis, refs e explicação em cada alternativa`, () => {
    const qs = completo().filter((q) => q.materia === materia);
    assert.ok(qs.length >= 24, `${qs.length} questões`);
    const niveis = new Set(qs.map((q) => q.nivel));
    assert.deepStrictEqual([...niveis].sort(), ["dificil", "facil", "medio"]);
    for (const q of qs) {
      assert.strictEqual(q.alternativas.length, 4);
      assert.ok(q.explicacoes[q.correta].startsWith("Correta"));
      q.explicacoes.forEach((e, i) => { if (i !== q.correta) assert.ok(e.startsWith("Errada"), e); });
      assert.ok(q.refs.length >= 1, "toda questão nova cita artigo: " + q.enunciado.slice(0, 50));
      assert.ok(q.comentario && q.comentario.length > 20);
    }
    assert.ok(qs.some((q) => q.gratuita), "entra na amostra grátis");
  });
}

test("validador aprova o banco (estrutura, gabarito e artigos citados no acervo)", () => {
  const saida = execFileSync("python", [path.join("scripts", "questoes", "validar.py"), path.join("scripts", "acervo_indice.json"), "index.html"], { cwd: RAIZ, env: { ...process.env, PYTHONIOENCODING: "utf-8" } }).toString();
  const linhas = saida.trim().split(/\r?\n/);
  assert.strictEqual(linhas.length, 2, "validador reportou problemas:\n" + linhas.slice(2).join("\n"));
  assert.match(saida, /Direito Eleitoral/);
});

test("doutrinas: 4 tópicos de cada matéria nova, com o 1º grátis", () => {
  const d = JSON.parse(fs.readFileSync(path.join(RAIZ, "scripts", "doutrinas", "saida", "doutrinas.json"), "utf8"));
  for (const m of ["eleitoral", "financeiro"]) {
    const t = d.filter((x) => x.materia === m);
    assert.strictEqual(t.length, 4, m);
    assert.deepStrictEqual(t.map((x) => x.gratuita), [true, false, false, false]);
    t.forEach((x) => assert.ok(x.dados.artigos.length >= 2));
  }
});

test("as duas matérias aparecem em MATERIAS e na tela de doutrinas", async () => {
  const app = carregarApp();
  ir(app, "doutrinas");
  await estabilizar(15);
  assert.match(texto(app), /Direito Eleitoral/);
  assert.match(texto(app), /Direito Financeiro/);
  clicar(app.w, app.doc.querySelector('[data-materia="financeiro"]'));
  await estabilizar();
  assert.match(texto(app), /Orçamento Público/);
  assert.match(texto(app), /Mais 3 tópicos de Direito Financeiro/);
  const ids = JSON.parse(app.w.eval("JSON.stringify(MATERIAS.map(m=>m.id))"));
  const doutrinas = JSON.parse(fs.readFileSync(path.join(RAIZ, "dados", "doutrinas-gratis.json"), "utf8"));
  for (const m of Object.keys(doutrinas.topicos)) assert.ok(ids.includes(m), "MATERIAS sem " + m);
});

test("a demonstração agora tem as 20 disciplinas da prova", async () => {
  const app = carregarApp();
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, app.doc.getElementById("simDemo"));
  await estabilizar(10);
  assert.strictEqual(app.w.eval("so.questoes.length"), 20);
  assert.strictEqual(app.w.eval("so.faltas.length"), 0);
});
