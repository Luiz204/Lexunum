// 2.2 — Caderno de erros e revisão espaçada (1, 7 e 30 dias; errar de novo reinicia).
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar, ir, texto } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
const json = (app, expr) => JSON.parse(app.w.eval(`JSON.stringify(${expr})`));

test("regra de agendamento: 1, 7 e 30 dias; erro reinicia; acerto fora da revisão não mexe", () => {
  const app = carregarApp();
  const ag = (a, ok, rev) => json(app, `agendarRevisao(${JSON.stringify(a)}, ${ok}, "2026-12-05", ${rev})`);
  const novo = ag(null, false, false);
  assert.deepStrictEqual([novo.etapa, novo.proxima_em, novo.erros], [0, "2026-12-06", 1]);
  const e1 = ag({ questao_id: "q", etapa: 0, proxima_em: "2026-12-05", erros: 1 }, true, true);
  assert.deepStrictEqual([e1.etapa, e1.proxima_em], [1, "2026-12-12"]);
  const e2 = ag({ questao_id: "q", etapa: 1, proxima_em: "2026-12-05", erros: 1 }, true, true);
  assert.deepStrictEqual([e2.etapa, e2.proxima_em], [2, "2027-01-04"]);
  assert.strictEqual(ag({ questao_id: "q", etapa: 2, proxima_em: "2026-12-05", erros: 1 }, true, true), null, "dominada sai do caderno");
  const reinicio = ag({ questao_id: "q", etapa: 2, proxima_em: "2026-12-30", erros: 2 }, false, false);
  assert.deepStrictEqual([reinicio.etapa, reinicio.proxima_em, reinicio.erros], [0, "2026-12-06", 3]);
  const fora = ag({ questao_id: "q", etapa: 1, proxima_em: "2026-12-12", erros: 1 }, true, false);
  assert.deepStrictEqual([fora.etapa, fora.proxima_em], [1, "2026-12-12"]);
});

test("errar no banco de questões põe a questão no caderno para amanhã", async () => {
  const app = carregarApp();
  ir(app, "questoes");
  await estabilizar(15);
  const card = app.doc.querySelector("#viewRoot .q-card");
  const q = json(app, `questoesFiltradas()[${card.dataset.qi}]`);
  clicar(app.w, card.querySelectorAll(".q-opt")[(q.correta + 1) % 4]);
  await estabilizar();
  const cad = json(app, "state.caderno");
  const r = cad[q.id];
  assert.ok(r, "entrou no caderno");
  assert.strictEqual(r.etapa, 0);
  assert.strictEqual(r.proxima_em, app.w.eval('somarDias(hojeISO(), 1)'));
  assert.ok(app.w.localStorage.getItem("lexunum.caderno").includes(q.id), "sem login fica no navegador");
});

test("contador aparece no menu, na barra inferior e no painel; sessão de revisão avança a etapa", async () => {
  const app = carregarApp();
  ir(app, "questoes");
  await estabilizar(15);
  const qs = json(app, "QUESTOES.slice(0,2)");
  app.w.eval(`state.caderno = ${JSON.stringify(Object.fromEntries(qs.map((q) => [q.id, { questao_id: q.id, materia: q.materia, etapa: 0, proxima_em: "2026-01-01", erros: 1 }])))}; goToView("dashboard");`);
  const badges = [...app.doc.querySelectorAll("[data-badge-revisar]")];
  assert.strictEqual(badges.length, 2);
  assert.ok(badges.every((b) => !b.hidden && b.textContent === "2"));
  assert.match(texto(app), /2 questões do caderno de erros para revisar hoje/);
  clicar(app.w, app.doc.querySelector('[data-passo="revisar"]'));
  assert.strictEqual(app.w.eval("state.view"), "revisar");
  clicar(app.w, $(app, "rvComecar"));
  // acerta a primeira
  clicar(app.w, app.doc.querySelector(`[data-rv-opt="${qs[0].correta}"]`));
  await estabilizar();
  assert.match(texto(app), /Próxima revisão em/);
  assert.strictEqual(json(app, `state.caderno["${qs[0].id}"]`).etapa, 1);
  clicar(app.w, $(app, "rvProxima"));
  // erra a segunda
  clicar(app.w, app.doc.querySelector(`[data-rv-opt="${(qs[1].correta + 1) % 4}"]`));
  await estabilizar();
  assert.match(texto(app), /volta amanhã/);
  assert.strictEqual(json(app, `state.caderno["${qs[1].id}"]`).erros, 2);
  clicar(app.w, $(app, "rvProxima"));
  assert.match(texto(app), /Revisão de hoje concluída/);
  assert.ok(badges.every((b) => b.hidden), "nada mais para hoje");
});

test("logado: o caderno é carregado e gravado na tabela revisoes", async () => {
  const db = { revisoes: [{ user_id: "u1", questao_id: "x1", materia: "Direito Civil", etapa: 1, proxima_em: "2026-01-01", erros: 1 }] };
  const app = carregarApp({ usuario: { id: "u1", email: "a@b.com", user_metadata: { termos_aceitos_em: "x" } }, db });
  await estabilizar(15);
  assert.ok(json(app, "state.caderno").x1);
  ir(app, "questoes");
  await estabilizar(15);
  const card = app.doc.querySelector("#viewRoot .q-card");
  const q = json(app, `questoesFiltradas()[${card.dataset.qi}]`);
  clicar(app.w, card.querySelectorAll(".q-opt")[(q.correta + 1) % 4]);
  await estabilizar(5);
  const up = app.supa.chamadas.find((c) => c.tabela === "revisoes" && c.acao === "upsert");
  assert.ok(up && up.payload.questao_id === q.id && up.payload.etapa === 0);
});

test("questão errada ou em branco no simulado também entra no caderno", async () => {
  const app = carregarApp();
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simDemo"));
  await estabilizar(10);
  app.w.eval("finalizarProva(false)");
  await estabilizar();
  assert.strictEqual(Object.keys(json(app, "state.caderno")).length, 20);
});
