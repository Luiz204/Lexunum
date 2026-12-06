// 1.5 — Controle de acesso por plano, limites do gratuito, planos, checkout e Minha assinatura.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { carregarApp, estabilizar, clicar, ir, texto, RAIZ } = require("./helpers");

const $ = (app, id) => app.doc.getElementById(id);
const USUARIO = { id: "u1", email: "ana@exemplo.com", user_metadata: { termos_aceitos_em: "2026-12-04T10:00:00Z" } };
const futuro = (dias) => new Date(Date.now() + dias * 86400000).toISOString();
const ASSINATURA_OAB = { user_id: "u1", plano: "oab", status: "ativa", tipo: "recorrente", periodo_fim: futuro(20), primeiro_pagamento_em: futuro(-40), ultimo_pagamento_id: "9", teste_usado: true };
const BANCO_PAGO = [
  { id: "q-paga-1", materia: "Direito Civil", nivel: "medio", enunciado: "Questão paga 1?", alternativas: ["a", "b", "c", "d"], explicacoes: ["Correta: x", "Errada: y", "Errada: z", "Errada: w"], correta: 0, comentario: "c", refs: [], ordem: 1 },
  { id: "q-paga-2", materia: "Direito Penal", nivel: "facil", enunciado: "Questão paga 2?", alternativas: ["a", "b", "c", "d"], explicacoes: ["Errada", "Correta", "Errada", "Errada"], correta: 1, comentario: "c", refs: [], ordem: 2 },
];
function rpcCota(limiteQuestao) {
  let usado = 0;
  return { consumir_cota: async (args) => {
    if (args.p_recurso === "questao") { usado++; return { data: { permitido: usado <= limiteQuestao, usado: Math.min(usado, limiteQuestao), limite: limiteQuestao, plano: "gratuito" }, error: null }; }
    return { data: { permitido: true, usado: 1, limite: 20 }, error: null };
  } };
}

test("o conteúdo pago não aparece no código-fonte nem nos arquivos públicos", () => {
  const saida = path.join(RAIZ, "scripts", "questoes", "saida", "questoes.json");
  const completo = JSON.parse(fs.readFileSync(saida, "utf8"));
  const publico = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8") + fs.readdirSync(path.join(RAIZ, "dados")).map((f) => fs.readFileSync(path.join(RAIZ, "dados", f), "utf8")).join("");
  const pagas = completo.filter((q) => !q.gratuita);
  const gratis = completo.filter((q) => q.gratuita);
  assert.ok(pagas.length > 300);
  const trecho = (t) => JSON.stringify(t).slice(1, -1).slice(0, 120);
  const vazadas = pagas.filter((q) => publico.includes(trecho(q.enunciado)) && publico.includes(trecho(q.alternativas[q.correta])));
  assert.deepStrictEqual(vazadas.map((q) => q.enunciado.slice(0, 60)), [], "questões pagas no site");
  assert.ok(gratis.every((q) => publico.includes(q.id)), "amostra grátis publicada");
  const dout = JSON.parse(fs.readFileSync(path.join(RAIZ, "scripts", "doutrinas", "saida", "doutrinas.json"), "utf8"));
  const doutPagas = dout.filter((d) => !d.gratuita);
  assert.ok(doutPagas.length > 50);
  assert.deepStrictEqual(doutPagas.filter((d) => publico.includes(JSON.stringify(d.dados.resumo).slice(1, 100))).map((d) => d.titulo), [], "doutrinas pagas no site");
});

test("index.html ficou abaixo de 250 KB", () => {
  const kb = fs.statSync(path.join(RAIZ, "index.html")).size / 1024;
  assert.ok(kb < 250, `index.html tem ${kb.toFixed(0)} KB`);
});

test("plano gratuito carrega só a amostra; plano pago carrega o banco do Supabase", async () => {
  const anon = carregarApp();
  ir(anon, "questoes");
  await estabilizar(15);
  assert.strictEqual(anon.w.eval("conteudo.questoes"), "gratis");
  assert.ok(anon.w.eval("QUESTOES.length") >= 20 && anon.w.eval("QUESTOES.length") < 60);
  assert.match(texto(anon), /questões de amostra/);

  const pago = carregarApp({ usuario: USUARIO, db: { assinaturas: [ASSINATURA_OAB], questoes: BANCO_PAGO } });
  await estabilizar(15);
  ir(pago, "questoes");
  await estabilizar(15);
  assert.strictEqual(pago.w.eval("conteudo.questoes"), "completo");
  assert.strictEqual(pago.w.eval("QUESTOES.length"), 2);
  assert.doesNotMatch(texto(pago), /questões de amostra/);
  assert.strictEqual($(pago, "planoRotulo").textContent, "Plano OAB");
});

test("ao sair da conta, o conteúdo pago some da memória", async () => {
  const app = carregarApp({ usuario: USUARIO, db: { assinaturas: [ASSINATURA_OAB], questoes: BANCO_PAGO } });
  await estabilizar(15);
  ir(app, "questoes");
  await estabilizar(15);
  clicar(app.w, $(app, "authSignOut"));
  await estabilizar(15);
  assert.strictEqual(app.w.eval("QUESTOES.some(q=>q.id==='q-paga-1')"), false);
  assert.strictEqual(app.w.eval("conteudo.questoes"), "gratis");
});

test("sem login: 10 questões por dia; a 11ª mostra o aviso de limite e a oferta de 7 dias", async () => {
  const app = carregarApp();
  ir(app, "questoes");
  await estabilizar(15);
  app.w.eval("state.quizLimite = 40; render();");
  const cards = [...app.doc.querySelectorAll("#viewRoot .q-card")];
  for (let i = 0; i < 10; i++) { clicar(app.w, cards[i].querySelector(".q-opt")); await estabilizar(2); }
  assert.strictEqual(app.doc.querySelectorAll(".q-card[data-answered]").length, 10);
  clicar(app.w, cards[10].querySelector(".q-opt"));
  await estabilizar(2);
  assert.ok(!cards[10].dataset.answered, "11ª questão não é revelada");
  assert.strictEqual($(app, "limiteModal").hidden, false);
  assert.match($(app, "limiteTexto").textContent, /Você usou suas 10 questões de hoje/);
  assert.strictEqual($(app, "limiteTeste").textContent, "Experimentar 7 dias grátis do OAB");
  // responder de novo a mesma questão não gasta a cota
  assert.strictEqual(JSON.parse(app.w.localStorage.getItem("lexunum.uso")).questao.length, 10);
});

test("logado no gratuito: a cota vem do servidor (rpc consumir_cota)", async () => {
  const app = carregarApp({ usuario: USUARIO, rpc: rpcCota(1) });
  await estabilizar(15);
  ir(app, "questoes");
  await estabilizar(15);
  const cards = app.doc.querySelectorAll("#viewRoot .q-card");
  clicar(app.w, cards[0].querySelector(".q-opt")); await estabilizar(3);
  clicar(app.w, cards[1].querySelector(".q-opt")); await estabilizar(3);
  assert.ok(cards[0].dataset.answered);
  assert.ok(!cards[1].dataset.answered);
  assert.ok(app.supa.chamadas.filter((c) => c.rpc === "consumir_cota").length >= 2);
  assert.strictEqual($(app, "limiteModal").hidden, false);
});

test("doutrinas: gratuito vê o 1º tópico e um convite; pago carrega todos do Supabase", async () => {
  const app = carregarApp();
  ir(app, "doutrinas");
  await estabilizar(15);
  clicar(app.w, app.doc.querySelector('[data-materia="civil"]'));
  await estabilizar();
  assert.strictEqual(app.doc.querySelectorAll(".dt-topico").length, 1);
  assert.match(texto(app), /Mais \d+ tópicos de Direito Civil/);

  const t = (titulo) => ({ titulo, resumo: "r", pontos: [], prova: [], artigos: [], precedentes: [] });
  const pago = carregarApp({ usuario: USUARIO, db: { assinaturas: [ASSINATURA_OAB], doutrinas: [0, 1, 2].map((i) => ({ materia: "civil", ordem: i, dados: t("Tópico " + i) })) } });
  await estabilizar(15);
  ir(pago, "doutrinas");
  await estabilizar(15);
  clicar(pago.w, pago.doc.querySelector('[data-materia="civil"]'));
  await estabilizar();
  assert.strictEqual(pago.doc.querySelectorAll(".dt-topico").length, 3);
  assert.doesNotMatch(texto(pago), /Mais \d+ tópicos/);
});

test("peças: gratuito vê o modelo mas não copia; pago copia", async () => {
  const app = carregarApp();
  ir(app, "pecas");
  await estabilizar(15);
  const b = app.doc.querySelector("[data-copiar]");
  clicar(app.w, b);
  await estabilizar();
  assert.strictEqual(app.w.__copiado, undefined);
  assert.match($(app, "limiteTexto").textContent, /Copiar os modelos/);
  assert.ok(app.doc.querySelector(".model-block").textContent.length > 100, "modelo visível");

  const pago = carregarApp({ usuario: USUARIO, db: { assinaturas: [ASSINATURA_OAB] } });
  await estabilizar(15);
  ir(pago, "pecas");
  await estabilizar(15);
  clicar(pago.w, pago.doc.querySelector("[data-copiar]"));
  await estabilizar();
  assert.ok(pago.w.__copiado && pago.w.__copiado.length > 100);
});

test("jurisprudência: 20 consultas por dia sem login; a 21ª é bloqueada", async () => {
  const app = carregarApp({ localStorage: { "lexunum.uso": JSON.stringify({ dia: new Date().getFullYear() + "-" + String(new Date().getMonth() + 1).padStart(2, "0") + "-" + String(new Date().getDate()).padStart(2, "0"), jurisprudencia: Array.from({ length: 20 }, (_, i) => "c" + i) }) } });
  ir(app, "jurisprudencia");
  await estabilizar(15);
  assert.match(texto(app), /Você usou suas 20 consultas de hoje/);
  assert.ok(!app.neonLog.some((l) => l.url.startsWith("/precedentes?select=id")));
});

test("página Planos: comparação, preços e oferta de 7 dias", async () => {
  const app = carregarApp();
  ir(app, "planos");
  const t = texto(app);
  for (const s of ["Gratuito", "Estudante", "OAB", "R$ 19,90/mês", "R$ 149/ano", "R$ 39,90/mês", "R$ 119 por 6 meses", "Experimentar 7 dias grátis", "20 consultas/dia", "art. 49"]) assert.ok(t.includes(s), s);
  assert.strictEqual(app.doc.querySelectorAll("[data-assinar]").length, 5);
});

test("assinar sem login abre o cadastro", async () => {
  const app = carregarApp();
  ir(app, "planos");
  clicar(app.w, app.doc.querySelector('[data-assinar="estudante_mensal"]'));
  await estabilizar();
  assert.strictEqual($(app, "authTitulo").textContent, "Criar conta");
  assert.ok($(app, "authPanel").classList.contains("open"));
});

test("checkout logado: confirmação com termos e chamada à função mp-assinar", async () => {
  let chamada = null;
  const app = carregarApp({ usuario: USUARIO, funcoes: { "mp-assinar": async (body) => { chamada = body; return { data: { erro: "Teste: sem gateway" }, error: null }; } } });
  await estabilizar(15);
  ir(app, "planos");
  clicar(app.w, app.doc.querySelector('[data-assinar="oab_mensal"][data-teste="1"]'));
  await estabilizar();
  assert.strictEqual($(app, "checkoutModal").hidden, false);
  const resumo = $(app, "checkoutResumo").textContent;
  assert.match(resumo, /7 dias grátis/);
  assert.match(resumo, /Termos de uso/);
  clicar(app.w, $(app, "checkoutIr"));
  await estabilizar();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(chamada)), { preco_id: "oab_mensal", teste: true });
  assert.match($(app, "checkoutMsg").textContent, /Teste: sem gateway/);
});

test("Minha assinatura mostra situação e renovação; cancelar pede confirmação e chama mp-cancelar", async () => {
  const cancelada = { ...ASSINATURA_OAB, status: "cancelada", cancelada_em: new Date().toISOString() };
  const app = carregarApp({ usuario: USUARIO, db: { assinaturas: [ASSINATURA_OAB] }, funcoes: { "mp-cancelar": async () => ({ data: { assinatura: cancelada, reembolso: false }, error: null }) } });
  await estabilizar(15);
  ir(app, "assinatura");
  assert.match(texto(app), /Ativa/);
  assert.match(texto(app), /Renova em/);
  const b = $(app, "assinCancelar");
  clicar(app.w, b);
  assert.ok(!app.supa.chamadas.some((c) => c.funcao === "mp-cancelar"), "primeiro clique só pede confirmação");
  clicar(app.w, b);
  await estabilizar();
  assert.ok(app.supa.chamadas.some((c) => c.funcao === "mp-cancelar"));
  assert.match(texto(app), /Acesso até/);
  assert.strictEqual(app.w.eval("planoAtual()"), "oab", "acesso continua até o fim do período");
});

test("assinatura cancelada com período vencido volta ao plano gratuito", async () => {
  const app = carregarApp({ usuario: USUARIO, db: { assinaturas: [{ ...ASSINATURA_OAB, status: "cancelada", periodo_fim: futuro(-1) }] } });
  await estabilizar(15);
  assert.strictEqual(app.w.eval("planoAtual()"), "gratuito");
  assert.strictEqual($(app, "planoRotulo").textContent, "Plano gratuito");
});

test("volta do Mercado Pago (?assinatura=retorno) confirma a assinatura", async () => {
  const db = { assinaturas: [] };
  const app = carregarApp({ usuario: USUARIO, db, url: "https://lexunum.vercel.app/?assinatura=retorno" });
  await estabilizar(15);
  assert.strictEqual(app.w.eval("state.view"), "assinatura");
  db.assinaturas.push({ ...ASSINATURA_OAB, status: "teste" }); // o webhook gravou
  await new Promise((r) => setTimeout(r, 3300));
  await estabilizar(10);
  assert.strictEqual(app.w.eval("planoAtual()"), "oab");
  assert.match(texto(app), /Em teste grátis/);
});
