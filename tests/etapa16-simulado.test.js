// 1.6 — Simulado no formato oficial: 80 questões, 5 horas, sorteio sem repetir, resultado por matéria.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar, ir, texto } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
const USUARIO = { id: "u1", email: "ana@exemplo.com", user_metadata: { termos_aceitos_em: "2026-12-04T10:00:00Z" } };
const futuro = (d) => new Date(Date.now() + d * 86400000).toISOString();
const OAB = { user_id: "u1", plano: "oab", status: "ativa", tipo: "recorrente", periodo_fim: futuro(20), teste_usado: true };

function bancoCompleto(app, extra = 2) {
  const dist = JSON.parse(app.w.eval("JSON.stringify(DISTRIBUICAO_OAB)"));
  const banco = [];
  dist.forEach(({ materia, n }) => {
    for (let i = 0; i < n + extra; i++) banco.push({ id: `${materia}-${i}`, materia, nivel: "medio", enunciado: `${materia} questão ${i}?`, alternativas: ["a", "b", "c", "d"], explicacoes: ["Correta: a", "Errada", "Errada", "Errada"], correta: 0, comentario: "c", refs: [], ordem: banco.length });
  });
  return banco;
}
const cotaOk = { consumir_cota: async () => ({ data: { permitido: true, usado: 1, limite: null }, error: null }) };

test("distribuição oficial: 20 disciplinas somando 80 questões, corte 40 e 5 horas", () => {
  const app = carregarApp();
  const dist = JSON.parse(app.w.eval("JSON.stringify(DISTRIBUICAO_OAB)"));
  assert.strictEqual(dist.length, 20);
  assert.strictEqual(dist.reduce((s, d) => s + d.n, 0), 80);
  assert.strictEqual(app.w.eval("CORTE_OAB"), 40);
  assert.strictEqual(app.w.eval("DURACAO_OAB"), 5 * 3600);
  const esperado = { "Ética Profissional": 8, "Filosofia do Direito": 2, "Direito Constitucional": 6, "Direito Eleitoral": 2, "Direitos Humanos": 2, "Direito Internacional": 2, "Direito Financeiro": 2, "Direito Tributário": 5, "Direito Administrativo": 5, "Direito Ambiental": 2, "Direito Civil": 6, "Direito da Criança e do Adolescente": 2, "Direito do Consumidor": 2, "Direito Empresarial": 4, "Direito Processual Civil": 6, "Direito Penal": 6, "Direito Processual Penal": 6, "Direito Previdenciário": 2, "Direito do Trabalho": 5, "Direito Processual do Trabalho": 5 };
  assert.deepStrictEqual(Object.fromEntries(dist.map((d) => [d.materia, d.n])), esperado);
});

test("sorteio respeita a distribuição e a ordem e evita questões vistas quando há estoque", () => {
  const app = carregarApp();
  const banco = bancoCompleto(app, 2);
  app.w.__banco = banco;
  const vistos = banco.filter((q) => q.materia === "Direito Civil").slice(0, 2).map((q) => q.id);
  const r = JSON.parse(app.w.eval(`JSON.stringify(sortearSimulado(window.__banco, DISTRIBUICAO_OAB, new Set(${JSON.stringify(vistos)})))`));
  assert.strictEqual(r.questoes.length, 80);
  assert.deepStrictEqual(r.faltas, []);
  const civil = r.questoes.filter((q) => q.materia === "Direito Civil");
  assert.strictEqual(civil.length, 6);
  assert.ok(civil.every((q) => !vistos.includes(q.id)), "não repete as vistas");
  assert.strictEqual(r.questoes[0].materia, "Ética Profissional");
  assert.strictEqual(r.questoes[79].materia, "Direito Processual do Trabalho");
  // sem estoque suficiente, reaproveita as vistas e depois avisa o que falta
  const pouco = banco.filter((q) => q.materia !== "Direito Eleitoral" && !(q.materia === "Direito Civil" && Number(q.id.split("-").pop()) > 3));
  app.w.__pouco = pouco;
  const r2 = JSON.parse(app.w.eval(`JSON.stringify(sortearSimulado(window.__pouco, DISTRIBUICAO_OAB, new Set(${JSON.stringify(vistos)})))`));
  assert.strictEqual(r2.questoes.filter((q) => q.materia === "Direito Civil").length, 4);
  assert.deepStrictEqual(r2.faltas, [{ materia: "Direito Eleitoral", faltam: 2 }, { materia: "Direito Civil", faltam: 2 }].sort((a, b) => (a.materia === "Direito Eleitoral" ? -1 : 1)));
});

test("demonstração sem login: 20 questões (1 por disciplina), total visível e detalhamento pede cadastro", async () => {
  const app = carregarApp();
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simDemo"));
  await estabilizar(10);
  const so = JSON.parse(app.w.eval("JSON.stringify({n: so.questoes.length, faltas: so.faltas, duracao: so.duracao, modo: so.modo})"));
  assert.strictEqual(so.modo, "demo");
  assert.strictEqual(so.n + so.faltas.reduce((s, f) => s + f.faltam, 0), 20);
  assert.strictEqual(so.duracao, 75 * 60);
  clicar(app.w, app.doc.querySelector('[data-marcar="0"]'));
  clicar(app.w, $(app, "provaFinalizar"));
  assert.match($(app, "provaMsg").textContent, /em branco/);
  clicar(app.w, $(app, "provaFinalizar"));
  await estabilizar();
  assert.match(texto(app), new RegExp(`/${so.n}`));
  assert.ok(app.doc.querySelector(".res-borrado"), "detalhamento borrado");
  assert.match(texto(app), /Crie sua conta grátis para ver em quais matérias/);
  // a demonstração é uma só
  clicar(app.w, $(app, "resNovo"));
  assert.ok($(app, "simDemo").disabled);
});

test("simulado oficial no plano OAB: 80 questões, 5 horas, navegação e resultado salvo com detalhamento", async () => {
  const app0 = carregarApp();
  const banco = bancoCompleto(app0);
  const db = { assinaturas: [OAB], questoes: banco };
  const app = carregarApp({ usuario: USUARIO, db, rpc: cotaOk });
  await estabilizar(15);
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simOficial"));
  await estabilizar(15);
  assert.strictEqual(app.w.eval("so.questoes.length"), 80);
  assert.match($(app, "provaTempo").textContent, /^(5:00:00|4:59:5\d)$/);
  assert.strictEqual(app.doc.querySelectorAll("[data-ir-questao]").length, 80);
  // responde 45 corretas (alternativa A) e 10 erradas, navegando pela grade
  for (let i = 0; i < 55; i++) {
    clicar(app.w, app.doc.querySelector(`[data-ir-questao="${i}"]`));
    clicar(app.w, app.doc.querySelector(`[data-marcar="${i < 45 ? 0 : 2}"]`));
  }
  clicar(app.w, $(app, "provaAnterior"));
  assert.strictEqual(app.w.eval("so.atual"), 53);
  clicar(app.w, $(app, "provaFinalizar")); clicar(app.w, $(app, "provaFinalizar"));
  await estabilizar(10);
  assert.match(texto(app), /45\/80/);
  assert.match(texto(app), /Você atingiu a nota de corte de 40 acertos/);
  assert.ok(app.doc.querySelectorAll(".res-tabela tbody tr").length === 20);
  assert.ok(!app.doc.querySelector(".res-borrado"));
  const salvo = db.resultados_simulado.find((r) => r.modo === "oab");
  assert.strictEqual(salvo.acertos, 45);
  assert.strictEqual(salvo.total, 80);
  assert.strictEqual(salvo.por_materia["Ética Profissional"].total, 8);
  assert.strictEqual(salvo.questoes.length, 80);
  // revisar e refazer só os erros (10 erradas + 25 em branco)
  clicar(app.w, $(app, "resRevisar"));
  assert.strictEqual(app.doc.querySelectorAll("#revisaoErros .q-card").length, 35);
  clicar(app.w, $(app, "resRefazer"));
  await estabilizar(10);
  assert.strictEqual(app.w.eval("so.modo"), "erros");
  assert.strictEqual(app.w.eval("so.questoes.length"), 35);
});

test("abaixo do corte mostra quantos acertos faltaram", async () => {
  const app0 = carregarApp();
  const app = carregarApp({ usuario: USUARIO, db: { assinaturas: [OAB], questoes: bancoCompleto(app0) }, rpc: cotaOk });
  await estabilizar(15);
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simOficial"));
  await estabilizar(15);
  for (let i = 0; i < 30; i++) { app.w.eval(`so.respostas[${i}] = 0`); }
  app.w.eval("finalizarProva(false)");
  await estabilizar();
  assert.match(texto(app), /Faltaram 10 acertos para a nota de corte de 40/);
});

test("tempo esgotado finaliza a prova sozinho", async () => {
  const app0 = carregarApp();
  const app = carregarApp({ usuario: USUARIO, db: { assinaturas: [OAB], questoes: bancoCompleto(app0) }, rpc: cotaOk });
  await estabilizar(15);
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simOficial"));
  await estabilizar(15);
  app.w.eval("so.inicio = Date.now() - (DURACAO_OAB + 5) * 1000");
  await new Promise((r) => setTimeout(r, 1200));
  assert.strictEqual(app.w.eval("so.ativo"), false);
  assert.match(texto(app), /tempo esgotado/);
});

test("plano Estudante sem cota no mês não começa o simulado oficial", async () => {
  const app0 = carregarApp();
  const est = { ...OAB, plano: "estudante" };
  const app = carregarApp({ usuario: USUARIO, db: { assinaturas: [est], questoes: bancoCompleto(app0) }, rpc: { consumir_cota: async () => ({ data: { permitido: false, usado: 1, limite: 1, plano: "estudante" }, error: null }) } });
  await estabilizar(15);
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simOficial"));
  await estabilizar(10);
  assert.strictEqual(app.w.eval("so.ativo"), false);
  assert.strictEqual($(app, "limiteModal").hidden, false);
  assert.match(texto(app), /limite do plano Estudante/);
});

test("plano gratuito não vê o botão do oficial, só a oferta", async () => {
  const app = carregarApp({ usuario: USUARIO });
  await estabilizar(15);
  ir(app, "simulado");
  await estabilizar(15);
  assert.strictEqual($(app, "simOficial"), null);
  assert.ok(app.doc.querySelector('.sim-modo [data-assinar="oab_mensal"]'));
});

test("prova em andamento sobrevive a recarregar a página", async () => {
  const app = carregarApp();
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simDemo"));
  await estabilizar(10);
  clicar(app.w, app.doc.querySelector('[data-marcar="2"]'));
  const salvo = app.w.localStorage.getItem("lexunum.simuladoEmAndamento");
  assert.ok(salvo);
  const app2 = carregarApp({ localStorage: { "lexunum.simuladoEmAndamento": salvo } });
  ir(app2, "simulado");
  await estabilizar(10);
  assert.strictEqual(app2.w.eval("so.ativo"), true);
  assert.strictEqual(app2.w.eval("so.respostas[0]"), 2);
  assert.ok(app2.doc.querySelector(".q-opt.marcada"));
});

test("treino por nível no estilo OAB: 80 questões, 5 horas, corte 40 e tempo esgotado finaliza", async () => {
  const app0 = carregarApp();
  const app = carregarApp({ usuario: USUARIO, db: { assinaturas: [OAB], questoes: bancoCompleto(app0) }, rpc: cotaOk });
  await estabilizar(15);
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simTreino"));
  assert.match($(app, "iniciarSimulado").textContent, /80 questões · 5h · corte 40/);
  clicar(app.w, $(app, "iniciarSimulado"));
  assert.strictEqual(app.w.eval("state.simuladoQuestoes.length"), 80);
  assert.strictEqual(app.w.eval("state.simuladoDuracao"), 5 * 3600);
  assert.strictEqual($(app, "timerLabel").textContent, "5:00:00");
  clicar(app.w, app.doc.querySelector("#simOpt0"));
  app.w.eval("state.simuladoTempo = state.simuladoDuracao - 1");
  await new Promise((r) => setTimeout(r, 1200));
  assert.match(texto(app), /1\/80/);
  assert.match(texto(app), /tempo esgotado, 79 sem resposta/);
  assert.match(texto(app), /Faltaram 39 acertos para a nota de corte de 40/);
  assert.strictEqual(app.w.eval("corteTreino(20)"), 10);
});

test("treino por nível continua funcionando", async () => {
  const app = carregarApp();
  ir(app, "simulado");
  await estabilizar(15);
  clicar(app.w, $(app, "simTreino"));
  clicar(app.w, $(app, "iniciarSimulado"));
  assert.match(texto(app), /Questão 1 de/);
  clicar(app.w, app.doc.querySelector("#simOpt0"));
  assert.match(texto(app), /Questão 2 de/);
});
