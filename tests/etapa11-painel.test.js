// 1.1 — Selo de sequência real, rodapé com plano e próximos passos gerados pelo desempenho.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar, ir, texto } = require("./helpers");

const USUARIO = { id: "u1", email: "ana@exemplo.com" };
function diasAtras(n, hora = 12) { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(hora, 0, 0, 0); return d.toISOString(); }

test("calcularSequencia: conta dias seguidos até hoje ou ontem", () => {
  const app = carregarApp();
  const seq = (datas) => app.w.eval(`calcularSequencia(${JSON.stringify(datas)})`);
  assert.strictEqual(seq([]), 0);
  assert.strictEqual(seq([diasAtras(0), diasAtras(1), diasAtras(2)]), 3);
  assert.strictEqual(seq([diasAtras(1), diasAtras(2)]), 2, "ontem ainda mantém a sequência");
  assert.strictEqual(seq([diasAtras(2), diasAtras(3)]), 0, "dois dias sem estudar zera");
  assert.strictEqual(seq([diasAtras(0, 9), diasAtras(0, 20), diasAtras(1)]), 2, "várias respostas no mesmo dia contam uma vez");
  assert.strictEqual(seq([diasAtras(0), diasAtras(2)]), 1, "buraco interrompe");
});

test("selo escondido sem login", async () => {
  const app = carregarApp();
  await estabilizar();
  assert.strictEqual(app.doc.getElementById("streakPill").hidden, true);
  assert.doesNotMatch(app.doc.body.innerHTML, /Protótipo/);
  assert.strictEqual(app.doc.getElementById("planoRotulo").textContent, "Plano gratuito");
});

test("selo mostra a sequência real do usuário logado", async () => {
  const db = { respostas_usuario: [0, 1, 2, 3].map((n) => ({ user_id: "u1", materia: "Direito Civil", enunciado: "e" + n, acertou: true, created_at: diasAtras(n) })) };
  const app = carregarApp({ usuario: USUARIO, db });
  await estabilizar(15);
  const pill = app.doc.getElementById("streakPill");
  assert.strictEqual(pill.hidden, false);
  assert.strictEqual(app.doc.getElementById("streakCount").textContent, "4");
});

test("selo escondido para logado com sequência zero", async () => {
  const db = { respostas_usuario: [{ user_id: "u1", materia: "X", enunciado: "e", acertou: true, created_at: diasAtras(5) }] };
  const app = carregarApp({ usuario: USUARIO, db });
  await estabilizar(15);
  assert.strictEqual(app.doc.getElementById("streakPill").hidden, true);
});

test("rodapé mostra o plano da assinatura e leva à página de planos", async () => {
  const app = carregarApp();
  await estabilizar();
  app.w.eval(`state.assinatura = {plano:"oab", status:"ativa", periodo_fim: new Date(Date.now()+86400000).toISOString()}; render();`);
  assert.strictEqual(app.doc.getElementById("planoRotulo").textContent, "Plano OAB");
  clicar(app.w, app.doc.getElementById("verPlanos"));
  assert.strictEqual(app.w.eval("state.view"), "planos");
  assert.match(texto(app), /Estudante/);
});

test("próximos passos sem login convidam ao simulado grátis", async () => {
  const app = carregarApp();
  await estabilizar();
  assert.match(texto(app), /simulado grátis/i);
  assert.doesNotMatch(texto(app), /Baixar a última prova aplicada/);
});

test("próximos passos: piores matérias (mín. 5), erros e simulado pendente", async () => {
  const r = [];
  const add = (materia, acertos, erros) => {
    for (let i = 0; i < acertos; i++) r.push({ user_id: "u1", materia, enunciado: materia + "-ok" + i, acertou: true, created_at: diasAtras(1) });
    for (let i = 0; i < erros; i++) r.push({ user_id: "u1", materia, enunciado: materia + "-err" + i, acertou: false, created_at: diasAtras(1) });
  };
  add("Direito Penal", 1, 4);      // 20%
  add("Direito Civil", 3, 3);      // 50%
  add("Direito Tributário", 5, 1); // 83%
  add("Ética Profissional", 0, 4); // só 4 respostas: não entra
  const app = carregarApp({ usuario: USUARIO, db: { respostas_usuario: r } });
  await estabilizar(15);
  const passos = app.w.eval("proximosPassos()");
  const reforco = JSON.parse(JSON.stringify(passos.filter((p) => p.tag === "Reforço").map((p) => p.valor)));
  assert.deepStrictEqual(reforco, ["Direito Penal", "Direito Civil"]);
  assert.ok(passos.some((p) => p.tag === "Revisão" && /12 questões erradas/.test(p.texto)));
  assert.ok(passos.some((p) => p.tag === "Simulado"));
  assert.ok(passos.some((p) => p.tag === "Prova"));
});

test("data da prova gera contagem regressiva", async () => {
  const d = new Date(); d.setDate(d.getDate() + 30);
  const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const app = carregarApp({ usuario: USUARIO, localStorage: { "lexunum.dataProva": iso } });
  await estabilizar(15);
  assert.match(texto(app), /Faltam 30 dias para a sua prova/);
});

test("botão Revisar erros filtra só as questões erradas", async () => {
  const app = carregarApp({ usuario: USUARIO });
  await estabilizar(15);
  ir(app, "questoes");
  await estabilizar(15);
  const enun = app.w.eval("QUESTOES[3].enunciado");
  app.w.eval(`state.respostas.push({materia:QUESTOES[3].materia, enunciado:QUESTOES[3].enunciado, acertou:false, created_at:new Date().toISOString()}); goToView("dashboard");`);
  clicar(app.w, app.doc.querySelector('[data-passo="erradas"]'));
  await estabilizar();
  assert.strictEqual(app.w.eval("state.view"), "questoes");
  assert.strictEqual(app.w.eval("questoesFiltradas().length"), 1);
  assert.strictEqual(app.w.eval("questoesFiltradas()[0].enunciado"), enun);
});

test("responder questão grava acertou no banco (Neon)", async () => {
  const app = carregarApp({ usuario: USUARIO });
  await estabilizar(15);
  ir(app, "questoes");
  await estabilizar(15);
  const card = app.doc.querySelector("#viewRoot .q-card");
  const correta = app.w.eval(`questoesFiltradas()[${card.dataset.qi}].correta`);
  clicar(app.w, card.querySelectorAll(".q-opt")[correta]);
  await estabilizar();
  const ins = app.supa.chamadas.find((c) => c.tabela === "respostas_usuario" && c.acao === "insert");
  assert.ok(ins);
  assert.strictEqual(ins.payload.acertou, true);
});
