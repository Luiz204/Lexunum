// 2.3 — Tema obrigatório em todas as questões, acerto por tema, evolução semanal e "Hoje você faria X de 80".
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { carregarApp, estabilizar, texto, RAIZ } = require("./helpers");

const json = (app, e) => JSON.parse(app.w.eval(`JSON.stringify(${e})`));
const USUARIO = { id: "u1", email: "a@b.com", user_metadata: { termos_aceitos_em: "x" } };
function diasAtras(n) { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(12, 0, 0, 0); return d.toISOString(); }

test("toda questão tem tema da lista fechada da sua matéria (banco e amostra grátis)", () => {
  const completo = JSON.parse(fs.readFileSync(path.join(RAIZ, "scripts", "questoes", "saida", "questoes.json"), "utf8"));
  const gratis = JSON.parse(fs.readFileSync(path.join(RAIZ, "dados", "questoes-gratis.json"), "utf8"));
  const app = carregarApp();
  const TEMAS = json(app, "CONTAGENS.temas");
  assert.strictEqual(Object.keys(TEMAS).length, 20);
  for (const q of completo.concat(gratis)) assert.ok(TEMAS[q.materia].includes(q.tema), `${q.id}: ${q.tema}`);
  for (const lista of Object.values(TEMAS)) assert.ok(lista.length >= 4 && new Set(lista).size === lista.length);
});

test("validador exige o tema: uma questão sem tema reprova", () => {
  const arq = path.join(RAIZ, "scripts", "questoes", "temas_atribuidos.json");
  const original = fs.readFileSync(arq, "utf8");
  const t = JSON.parse(original);
  const id = Object.keys(t)[0];
  delete t[id];
  fs.writeFileSync(arq, JSON.stringify(t));
  try {
    const saida = execFileSync("python", [path.join("scripts", "questoes", "validar.py"), path.join("scripts", "acervo_indice.json")], { cwd: RAIZ, env: { ...process.env, PYTHONIOENCODING: "utf-8" } }).toString();
    assert.match(saida, /tema\?/);
  } finally { fs.writeFileSync(arq, original); }
});

test("desempenho por tema, evolução semanal e estimativa calculados a partir das respostas", async () => {
  const app0 = carregarApp();
  app0.w.eval("garantirQuestoes()");
  await estabilizar(15);
  const qs = json(app0, "QUESTOES");
  const etica = qs.filter((q) => q.materia === "Ética Profissional");
  const r = [];
  // 10 respostas de Ética nesta semana: 2 acertos; 10 de outras matérias há 2 semanas: 8 acertos
  for (let i = 0; i < 10; i++) r.push({ user_id: "u1", materia: "Ética Profissional", enunciado: etica[i % etica.length].enunciado, tema: etica[i % etica.length].tema, acertou: i < 2, created_at: diasAtras(0) });
  for (let i = 0; i < 10; i++) r.push({ user_id: "u1", materia: "Direito Civil", enunciado: "x" + i, tema: "Contratos", acertou: i < 8, created_at: diasAtras(14) });
  const app = carregarApp({ usuario: USUARIO, db: { respostas_usuario: r } });
  await estabilizar(20);
  const temas = json(app, "desempenhoPorTema()");
  const contratos = temas.find((t) => t.tema === "Contratos");
  assert.deepStrictEqual([contratos.acertos, contratos.total], [8, 10]);
  const sem = json(app, "evolucaoSemanal(8)");
  assert.strictEqual(sem.length, 8);
  assert.deepStrictEqual([sem[7].total, sem[7].acertos], [10, 2]);
  assert.deepStrictEqual([sem[5].total, sem[5].acertos], [10, 8]);
  const est = json(app, "estimativaProva()");
  // Ética 20% × 8 + Civil 80% × 6 + 66 questões das outras matérias × média geral 50% = 1,6 + 4,8 + 33 = 39,4 → 39
  assert.strictEqual(est.acertos, 39);
  assert.match(texto(app), /Hoje você faria 39 de 80/);
  assert.match(texto(app), /Faltam 1 acertos para a nota de corte/);
  assert.match(texto(app), /Acerto por tema/);
});

test("com poucas respostas, a estimativa pede mais questões", async () => {
  const app = carregarApp({ usuario: USUARIO, db: { respostas_usuario: [{ user_id: "u1", materia: "Direito Civil", enunciado: "a", acertou: true, created_at: diasAtras(0) }] } });
  await estabilizar(15);
  assert.match(texto(app), /Responda pelo menos 20 questões/);
});

test("a resposta é gravada com o tema e o id da questão", async () => {
  const app = carregarApp({ usuario: USUARIO });
  await estabilizar(15);
  app.w.eval("goToView('questoes')");
  await estabilizar(15);
  const card = app.doc.querySelector("#viewRoot .q-card");
  card.querySelector(".q-opt").dispatchEvent(new app.w.MouseEvent("click", { bubbles: true }));
  await estabilizar(5);
  const ins = app.supa.chamadas.find((c) => c.tabela === "respostas_usuario" && c.acao === "insert");
  assert.ok(ins.payload.tema && ins.payload.questao_id);
});
