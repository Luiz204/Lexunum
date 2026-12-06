// Cobertura das funcionalidades existentes: Vade Mecum, Jurisprudência, Doutrinas, Peças, Questões, Simulado e contingência.
const test = require("node:test");
const assert = require("node:assert");
const { carregarApp, estabilizar, clicar, ir, texto } = require("./helpers");

test("carrega sem erros de script e mostra o painel", async () => {
  const app = carregarApp();
  await estabilizar();
  assert.deepStrictEqual(app.erros, []);
  assert.match(texto(app), /Bom estudo/);
});

test("Vade Mecum lista artigos do acervo e busca por número", async () => {
  const app = carregarApp();
  ir(app, "vademecum");
  await estabilizar();
  assert.match(texto(app), /3 leis e códigos/);
  assert.match(texto(app), /CF · Art\. 1/);
  app.doc.getElementById("vmSearch").value = "5";
  clicar(app.w, app.doc.getElementById("vmBuscar"));
  await estabilizar();
  assert.match(texto(app), /Art\. 5/);
  assert.ok(app.neonLog.some((l) => l.url.includes("numero=eq.5")));
});

test("Vade Mecum: busca por palavra-chave usa buscar_dispositivos", async () => {
  const app = carregarApp();
  ir(app, "vademecum");
  await estabilizar();
  app.doc.getElementById("vmSearch").value = "dano";
  clicar(app.w, app.doc.getElementById("vmBuscar"));
  await estabilizar();
  assert.ok(app.neonLog.some((l) => l.url.includes("/rpc/buscar_dispositivos")));
  assert.match(texto(app), /resultado\(s\) para “dano”/);
});

test("busca global leva ao Vade Mecum", async () => {
  const app = carregarApp();
  const g = app.doc.getElementById("globalSearch");
  g.value = "art. 927";
  g.dispatchEvent(new app.w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await estabilizar();
  assert.strictEqual(app.w.eval("state.view"), "vademecum");
  assert.ok(app.neonLog.some((l) => l.url.includes("numero=eq.927")));
});

test("Jurisprudência lista precedentes com fonte oficial", async () => {
  const app = carregarApp();
  ir(app, "jurisprudencia");
  await estabilizar();
  assert.match(texto(app), /Súmula Vinculante 1/);
  const fonte = [...app.doc.querySelectorAll("#jpLista a")].find((a) => /Fonte oficial/.test(a.textContent));
  assert.ok(fonte && fonte.href.startsWith("https://portal.stf.jus.br"));
});

test("Doutrinas: abre matéria e tópico, com link Abrir no Vade Mecum", async () => {
  const app = carregarApp();
  ir(app, "doutrinas");
  await estabilizar();
  clicar(app.w, app.doc.querySelector('[data-materia="civil"]'));
  await estabilizar();
  assert.match(texto(app), /Tópicos de estudo/);
  clicar(app.w, app.doc.querySelector("[data-alternar='0']"));
  await estabilizar();
  const art = app.doc.querySelector(".dt-art");
  assert.ok(art, "tópico deveria ter artigos");
  clicar(app.w, art);
  await estabilizar();
  const abrir = app.doc.querySelector(".dt-vm");
  if (abrir) { // só aparece quando o artigo existe no acervo simulado
    clicar(app.w, abrir);
    await estabilizar();
    assert.strictEqual(app.w.eval("state.view"), "vademecum");
  }
});

test("Peças: lista, abre modelo e busca", async () => {
  const app = carregarApp();
  ir(app, "pecas");
  await estabilizar(15);
  const n = app.w.eval("PECAS.length");
  assert.ok(n >= 11);
  const cab = app.doc.querySelector("[data-peca]");
  clicar(app.w, cab);
  assert.ok(app.doc.getElementById("body-" + cab.dataset.peca).classList.contains("open"));
  const busca = app.doc.getElementById("pecaBusca");
  busca.value = "habeas";
  busca.dispatchEvent(new app.w.Event("input", { bubbles: true }));
  assert.match(app.doc.getElementById("listaPecas").textContent, /Habeas/i);
});

test("Questões: responder mostra gabarito e explicações", async () => {
  const app = carregarApp();
  ir(app, "questoes");
  await estabilizar();
  await estabilizar(15);
  const card = app.doc.querySelector("#viewRoot .q-card");
  clicar(app.w, card.querySelector(".q-opt"));
  await estabilizar();
  assert.ok(card.querySelector(".q-opt.correct"));
  assert.ok(card.querySelector(".q-comment.show"));
});

test("Questões: importação por JSON", async () => {
  const app = carregarApp();
  ir(app, "questoes");
  await estabilizar(15);
  app.doc.getElementById("importArea").value = JSON.stringify([{ materia: "Matéria Importada X", enunciado: "Enunciado teste", alternativas: ["a", "b", "c", "d"], correta: 1, comentario: "ok" }]);
  clicar(app.w, app.doc.getElementById("btnImportar"));
  await estabilizar();
  assert.ok(app.w.eval("state.questoesImportadas.length") === 1);
  assert.ok([...app.doc.querySelectorAll("#filtroMateria option")].some((o) => o.value === "Matéria Importada X"));
});

test("Questões: parser do PDF reconhece o formato do modelo", async () => {
  const app = carregarApp();
  const r = app.w.eval(`parseTextoQuestoes("\\nQuestão 1\\nMatéria: Direito Civil\\nEnunciado: Teste?\\nA) um\\nB) dois\\nC) três\\nD) quatro\\nCorreta: C\\nComentário: porque sim\\nNível: difícil\\n")`);
  assert.strictEqual(r.questoes.length, 1);
  assert.strictEqual(r.questoes[0].correta, 2);
  assert.strictEqual(r.questoes[0].nivel, "dificil");
});

test("contingência: com o acervo fora do ar, Vade Mecum e Jurisprudência usam a seleção curada", async () => {
  const app = carregarApp({ neonFora: true });
  ir(app, "vademecum");
  await estabilizar(15);
  assert.match(texto(app), /acervo completo está indisponível/);
  assert.ok(app.doc.getElementById("vmSearchCurado"));
  assert.match(texto(app), /Constituição Federal/);
  ir(app, "jurisprudencia");
  await estabilizar(15);
  assert.match(texto(app), /Exibindo a seleção curada/);
});

test("contingência: sem rede nenhuma, a tela avisa em vez de quebrar", async () => {
  const app = carregarApp({ semRede: true });
  ir(app, "vademecum");
  await estabilizar(15);
  assert.match(texto(app), /acervo completo está indisponível/);
  assert.match(texto(app), /verifique sua conexão/);
  assert.deepStrictEqual(app.erros, []);
});

test("notas de estudo curadas aparecem no Vade Mecum com o acervo no ar", async () => {
  const app = carregarApp();
  ir(app, "vademecum");
  await estabilizar(15);
  assert.ok(Object.keys(app.w.eval("NOTAS_CURADAS")).length > 50);
  assert.match(texto(app), /Nota de estudo/);
});
