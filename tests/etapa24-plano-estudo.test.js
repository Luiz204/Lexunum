// 2.4 — Plano de estudo com data: pesos pela distribuição e pelo desempenho, agenda semanal e reprogramação.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { carregarApp, estabilizar, clicar, ir, texto, RAIZ } = require("./helpers");

const MODULO = fs.readFileSync(path.join(RAIZ, "js", "plano-estudo.js"), "utf8");
const json = (app, e) => JSON.parse(app.w.eval(`JSON.stringify(${e})`));
const $ = (app, id) => app.doc.getElementById(id);
const USUARIO = { id: "u1", email: "a@b.com", user_metadata: { termos_aceitos_em: "x" } };
const futuro = (d) => new Date(Date.now() + d * 86400000).toISOString();
const OAB = { user_id: "u1", plano: "oab", status: "ativa", periodo_fim: futuro(60), teste_usado: true };
function comModulo(op) { const app = carregarApp(op); app.w.eval(MODULO); return app; }
function iso(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

test("pesos: questões na prova × fator de desempenho (1 sem dados; mais peso para a matéria de pior acerto)", async () => {
  const r = [];
  for (let i = 0; i < 10; i++) r.push({ user_id: "u1", materia: "Ética Profissional", enunciado: "e" + i, acertou: i < 2, created_at: futuro(-1) });
  for (let i = 0; i < 10; i++) r.push({ user_id: "u1", materia: "Direito Civil", enunciado: "c" + i, acertou: i < 9, created_at: futuro(-1) });
  const app = comModulo({ usuario: USUARIO, db: { respostas_usuario: r } });
  await estabilizar(15);
  const p = Object.fromEntries(json(app, "pesosDoPlano()").map((x) => [x.materia, x]));
  assert.strictEqual(p["Ética Profissional"].fator, 1.3);
  assert.strictEqual(p["Ética Profissional"].peso, 8 * 1.3);
  assert.strictEqual(p["Direito Civil"].fator, 0.6);
  assert.strictEqual(p["Direito Penal"].fator, 1);
  assert.strictEqual(p["Direito Penal"].peso, 6);
});

test("agenda: só nos dias escolhidos, até a véspera da prova, com as horas do dia e um simulado por semana", () => {
  const app = comModulo();
  const hoje = "2026-12-07"; // segunda-feira
  const ag = json(app, `gerarAgenda({data_prova:"2027-01-04", horas_dia:2, dias_semana:[1,2,3,4,5]}, "${hoje}", pesosDoPlano())`);
  const dias = [...new Set(ag.map((b) => b.data))];
  assert.strictEqual(dias.length, 20, "4 semanas × 5 dias");
  for (const d of dias) {
    const dow = new Date(d + "T12:00:00").getDay();
    assert.ok(dow >= 1 && dow <= 5, d);
    assert.ok(d < "2027-01-04");
    assert.strictEqual(ag.filter((b) => b.data === d).reduce((s, b) => s + b.minutos, 0), 120, d);
  }
  assert.strictEqual(ag.filter((b) => b.tipo === "simulado").length, 4);
  const min = (m) => ag.filter((b) => b.materia === m).reduce((s, b) => s + b.minutos, 0);
  assert.ok(min("Ética Profissional") > min("Direito Ambiental") * 3, "Ética (8 questões) recebe bem mais tempo que Ambiental (2)");
});

test("reprogramar: blocos atrasados não feitos vão para os próximos dias; feitos ficam onde estão", () => {
  const app = comModulo();
  const plano = { data_prova: iso(40), horas_dia: 1, dias_semana: [0, 1, 2, 3, 4, 5, 6], agenda: [
    { id: "a", data: iso(-3), materia: "Direito Civil", minutos: 30, tipo: "estudo", feito: false },
    { id: "b", data: iso(-2), materia: "Direito Penal", minutos: 30, tipo: "estudo", feito: true },
    { id: "c", data: iso(1), materia: "Ética Profissional", minutos: 60, tipo: "estudo", feito: false },
  ] };
  app.w.__p = plano;
  const n = app.w.eval(`reprogramarAtrasados(window.__p, "${iso(0)}")`);
  assert.strictEqual(n, 1);
  const p = json(app, "window.__p");
  const a = p.agenda.find((x) => x.id === "a");
  assert.ok(a.data >= iso(0));
  assert.strictEqual(a.reprogramado_de, iso(-3));
  assert.strictEqual(p.agenda.find((x) => x.id === "b").data, iso(-2));
});

test("fora do plano OAB, a tela mostra a oferta", async () => {
  const app = comModulo({ usuario: USUARIO });
  await estabilizar(15);
  ir(app, "plano");
  assert.match(texto(app), /recurso do plano OAB/);
});

test("plano OAB: monta a agenda, mostra a semana e marca bloco como feito", async () => {
  const app = comModulo({ usuario: USUARIO, db: { assinaturas: [OAB] } });
  await estabilizar(15);
  ir(app, "plano");
  await estabilizar(5);
  $(app, "peData").value = "";
  clicar(app.w, $(app, "peGerar"));
  assert.match($(app, "peMsg").textContent, /data de prova futura/);
  $(app, "peData").value = iso(30);
  $(app, "peHoras").value = "2";
  app.doc.querySelectorAll("[data-pe-dia]").forEach((c) => (c.checked = true));
  clicar(app.w, $(app, "peGerar"));
  await estabilizar(5);
  assert.match(texto(app), /Agenda montada/);
  assert.match(texto(app), /dias até a prova/);
  assert.strictEqual(app.doc.querySelectorAll(".pe-dia").length, 7);
  const cb = app.doc.querySelector("[data-pe-bloco]");
  assert.ok(cb, "há blocos nesta semana");
  cb.checked = true;
  cb.dispatchEvent(new app.w.Event("change"));
  await estabilizar(5);
  const ups = app.supa.chamadas.filter((c) => c.tabela === "planos_estudo" && c.acao === "upsert");
  assert.ok(ups.length >= 2);
  assert.ok(ups[ups.length - 1].payload.agenda.some((b) => b.feito));
  assert.strictEqual(app.w.localStorage.getItem("lexunum.dataProva"), iso(30), "a data também alimenta a contagem do painel");
});

test("página de planos anuncia correção e plano de estudo no OAB (sem 'em breve')", () => {
  const app = carregarApp();
  ir(app, "planos");
  assert.doesNotMatch(texto(app), /em breve/);
  assert.match(texto(app), /Plano de estudo com agenda/);
});
