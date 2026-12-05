/* Plano de estudo com data (2.4) — módulo carregado sob demanda pela tela "Plano de estudo".
   Usa as globais do index.html (state, esc, render, DISTRIBUICAO_OAB, desempenhoPorMateria...). */

var DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
var BLOCO_MIN = 30;           // menor bloco de estudo, em minutos
var pe = { plano: null, carregado: false, carregando: false, erro: null, semana: 0, editando: false, msg: "" };

/* Peso de cada matéria: questões na prova × fator de desempenho.
   Sem dados (menos de 5 respostas) o fator é 1; acerto de 20% vira 1,3; de 90% vira 0,6. */
function pesosDoPlano() {
  var dados = {};
  (typeof desempenhoPorMateria === "function" ? desempenhoPorMateria() : []).forEach(function (x) { if (x.total >= 5) dados[x.materia] = x.taxa; });
  return DISTRIBUICAO_OAB.map(function (d) {
    var taxa = dados[d.materia];
    var fator = taxa == null ? 1 : Math.round((0.5 + (1 - taxa)) * 100) / 100;
    return { materia: d.materia, n: d.n, taxa: taxa == null ? null : taxa, fator: fator, peso: d.n * fator };
  });
}
function diasDeEstudo(inicio, fim, diasSemana) {
  var lista = [], d = inicio;
  while (d < fim) {
    var p = d.split("-").map(Number);
    if (diasSemana.indexOf(new Date(p[0], p[1] - 1, p[2]).getDay()) >= 0) lista.push(d);
    d = somarDias(d, 1);
  }
  return lista;
}
/* Divide minutos entre matérias pelo maior resto, em blocos de 30 min. */
function repartir(totalBlocos, pesos) {
  var soma = pesos.reduce(function (s, p) { return s + p.peso; }, 0) || 1;
  var cotas = pesos.map(function (p) { var exato = totalBlocos * p.peso / soma; return { materia: p.materia, blocos: Math.floor(exato), resto: exato - Math.floor(exato) }; });
  var falta = totalBlocos - cotas.reduce(function (s, c) { return s + c.blocos; }, 0);
  cotas.slice().sort(function (a, b) { return b.resto - a.resto; }).slice(0, falta).forEach(function (c) { c.blocos++; });
  return cotas;
}
/* Gera a agenda de hoje até a véspera da prova. Uma semana por vez: a cada semana, um simulado
   (se houver tempo) e o restante repartido pelos pesos, intercalando matérias no mesmo dia. */
function gerarAgenda(config, hoje, pesos) {
  var dias = diasDeEstudo(hoje, config.data_prova, config.dias_semana);
  var porDia = Math.max(1, Math.round(config.horas_dia * 60 / BLOCO_MIN));
  var agenda = [], seq = 0;
  var semanas = {};
  dias.forEach(function (d) { var k = diaLocal(inicioDaSemana(d + "T12:00:00")); (semanas[k] = semanas[k] || []).push(d); });
  Object.keys(semanas).sort().forEach(function (k) {
    var ds = semanas[k];
    var capacidade = ds.length * porDia;
    var blocosSimulado = 0;
    if (capacidade * BLOCO_MIN >= 6 * 60) {           // ao menos 6 h na semana: um simulado
      blocosSimulado = Math.min(porDia, Math.round(5 * 60 / BLOCO_MIN));
      agenda.push({ id: "b" + (seq++), data: ds[ds.length - 1], tipo: "simulado", materia: "Simulado OAB", minutos: blocosSimulado * BLOCO_MIN, feito: false });
    }
    var cotas = repartir(capacidade - blocosSimulado, pesos).filter(function (c) { return c.blocos > 0; });
    var fila = [];
    while (cotas.some(function (c) { return c.blocos > 0; })) {
      cotas.sort(function (a, b) { return b.blocos - a.blocos; });
      cotas.forEach(function (c) { if (c.blocos > 0) { fila.push(c.materia); c.blocos--; } });
    }
    var livre = ds.map(function (d, i) { return { data: d, blocos: porDia - (i === ds.length - 1 ? blocosSimulado : 0) }; });
    var di = 0;
    fila.forEach(function (materia) {
      var guarda = 0;
      while (livre[di % livre.length].blocos <= 0 && guarda++ < livre.length) di++;
      var dia = livre[di % livre.length];
      if (dia.blocos <= 0) return;
      var ult = agenda[agenda.length - 1];
      if (ult && ult.data === dia.data && ult.materia === materia && ult.tipo === "estudo") ult.minutos += BLOCO_MIN;
      else agenda.push({ id: "b" + (seq++), data: dia.data, tipo: "estudo", materia: materia, minutos: BLOCO_MIN, feito: false });
      dia.blocos--; di++;
    });
  });
  return agenda.sort(function (a, b) { return a.data.localeCompare(b.data); });
}
/* Blocos de dias anteriores e não feitos vão para os próximos dias de estudo, nos dias com menos carga. */
function reprogramarAtrasados(plano, hoje) {
  var atrasados = plano.agenda.filter(function (b) { return !b.feito && b.data < hoje; });
  if (!atrasados.length) return 0;
  var futuros = diasDeEstudo(hoje, plano.data_prova, plano.dias_semana).slice(0, 14);
  if (!futuros.length) return 0;
  var carga = {};
  futuros.forEach(function (d) { carga[d] = 0; });
  plano.agenda.forEach(function (b) { if (carga[b.data] != null) carga[b.data] += b.minutos; });
  atrasados.forEach(function (b) {
    var destino = futuros.slice().sort(function (x, y) { return carga[x] - carga[y] || x.localeCompare(y); })[0];
    b.reprogramado_de = b.reprogramado_de || b.data;
    b.data = destino; carga[destino] += b.minutos;
  });
  plano.agenda.sort(function (a, b) { return a.data.localeCompare(b.data); });
  return atrasados.length;
}
function minutosTexto(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + "h" : "") + (r ? (h ? String(r).padStart(2, "0") : r + "min") : (h ? "" : "0min")); }

/* ---------- Persistência (tabela planos_estudo; cópia local se a tabela não existir) ---------- */
function chaveLocalPlano() { return "lexunum.planoEstudo." + (state.usuario ? state.usuario.id : "anon"); }
async function carregarPlanoEstudo() {
  if (pe.carregando || pe.carregado) return;
  pe.carregando = true;
  try {
    var r = await supabaseClient.from("planos_estudo").select("*").eq("user_id", state.usuario.id).maybeSingle();
    if (r.error) throw r.error;
    pe.plano = r.data || null;
  } catch (e) {
    try { pe.plano = JSON.parse(localStorage.getItem(chaveLocalPlano()) || "null"); } catch (e2) { pe.plano = null; }
  }
  pe.carregado = true; pe.carregando = false;
  if (pe.plano && reprogramarAtrasados(pe.plano, hojeISO())) { pe.msg = "Reprogramamos os blocos atrasados para os próximos dias de estudo."; salvarPlanoEstudo(); }
  if (state.view === "plano") render();
}
async function salvarPlanoEstudo() {
  var p = pe.plano;
  try { localStorage.setItem(chaveLocalPlano(), JSON.stringify(p)); } catch (e) { }
  try {
    await supabaseClient.from("planos_estudo").upsert({ user_id: state.usuario.id, data_prova: p.data_prova, horas_dia: p.horas_dia, dias_semana: p.dias_semana, agenda: p.agenda, atualizado_em: new Date().toISOString() });
  } catch (e) { /* fica a cópia local */ }
}

/* ---------- Tela ---------- */
function renderPlanoEstudo() {
  var intro = '<h1>Plano de estudo</h1><p class="lede">Informe a data da prova, quantas horas você estuda por dia e em quais dias. A plataforma monta sua agenda semanal, com mais tempo para as matérias que mais caem e para as que você mais erra, e reprograma o que ficar atrasado.</p>';
  if (!state.usuario || planoAtual() !== "oab") {
    return intro + blocoPlanos("O plano de estudo é um recurso do plano OAB", "Agenda semanal até o dia da prova, com peso pela distribuição da FGV e pelo seu desempenho, simulados semanais e reprogramação automática.");
  }
  if (!pe.carregado) { carregarPlanoEstudo(); return intro + '<p class="vm-status">Carregando seu plano...</p>'; }
  var p = pe.plano;
  if (!p || pe.editando) return intro + renderConfigPlano(p);
  var hoje = hojeISO();
  var semanaIni = diaLocal(inicioDaSemana(hoje + "T12:00:00"));
  var ini = somarDias(semanaIni, 7 * pe.semana), fim = somarDias(ini, 7);
  var daSemana = p.agenda.filter(function (b) { return b.data >= ini && b.data < fim; });
  var total = p.agenda.reduce(function (s, b) { return s + b.minutos; }, 0);
  var feitos = p.agenda.filter(function (b) { return b.feito; }).reduce(function (s, b) { return s + b.minutos; }, 0);
  var atrasados = p.agenda.filter(function (b) { return !b.feito && b.data < hoje; }).length;
  var diasProva = diasAte(p.data_prova);
  var colunas = [];
  for (var i = 0; i < 7; i++) {
    var d = somarDias(ini, i);
    var blocos = daSemana.filter(function (b) { return b.data === d; });
    colunas.push('<div class="pe-dia ' + (d === hoje ? "hoje" : "") + '"><div class="pe-dia-cab">' + DIAS_SEMANA[(i + 1) % 7] + ' <span>' + d.slice(8, 10) + "/" + d.slice(5, 7) + "</span></div>" +
      (blocos.length ? blocos.map(function (b) {
        return '<label class="pe-bloco ' + b.tipo + (b.feito ? " feito" : "") + (!b.feito && b.data < hoje ? " atrasado" : "") + '"><input type="checkbox" data-pe-bloco="' + esc(b.id) + '" ' + (b.feito ? "checked" : "") + '>' +
          '<span><strong>' + esc(b.materia) + '</strong><small>' + minutosTexto(b.minutos) + (b.reprogramado_de ? " · reprogramado" : "") + "</small></span></label>";
      }).join("") : '<div class="pe-vazio">' + (d < hoje ? "—" : p.dias_semana.indexOf((i + 1) % 7) >= 0 ? "Livre" : "Folga") + "</div>") + "</div>");
  }
  var pesos = pesosDoPlano().slice().sort(function (a, b) { return b.peso - a.peso; });
  return intro +
    (pe.msg ? '<div class="notice">' + esc(pe.msg) + "</div>" : "") +
    '<div class="rv-etapas"><div><b>' + (diasProva == null ? "—" : Math.max(0, diasProva)) + '</b><span>dias até a prova</span></div><div><b>' + minutosTexto(total) + '</b><span>planejadas</span></div><div><b>' + (total ? Math.round(100 * feitos / total) : 0) + '%</b><span>cumprido</span></div><div><b>' + atrasados + '</b><span>blocos atrasados</span></div></div>' +
    (atrasados ? '<div class="notice">Você tem ' + atrasados + ' ' + (atrasados === 1 ? "bloco atrasado" : "blocos atrasados") + '. <button class="btn ghost" id="peReprogramar">Reprogramar atrasados</button></div>' : "") +
    '<div class="rv-topo"><button class="btn ghost" id="peAnterior" ' + (pe.semana <= 0 ? "disabled" : "") + '>← Semana anterior</button><strong>Semana de ' + ini.slice(8, 10) + "/" + ini.slice(5, 7) + '</strong><button class="btn ghost" id="peProxima" ' + (fim > p.data_prova ? "disabled" : "") + '>Próxima semana →</button></div>' +
    '<div class="pe-semana">' + colunas.join("") + "</div>" +
    '<div style="display:flex; gap:8px; flex-wrap:wrap; margin:16px 0;"><button class="btn ghost" id="peEditar">Alterar data, horas ou dias</button><button class="btn ghost" id="peRefazer">Refazer com meu desempenho atual</button></div>' +
    '<details class="tm-tabela"><summary>Como o tempo foi dividido</summary><div class="tabela-rolagem"><table class="res-tabela"><thead><tr><th>Matéria</th><th class="num">Questões na prova</th><th class="num">Seu acerto</th><th class="num">Peso</th></tr></thead><tbody>' +
    pesos.map(function (x) { return "<tr><td>" + esc(x.materia) + '</td><td class="num">' + x.n + '</td><td class="num">' + (x.taxa == null ? "sem dados" : Math.round(x.taxa * 100) + "%") + '</td><td class="num">' + x.peso.toFixed(1).replace(".", ",") + "</td></tr>"; }).join("") +
    "</tbody></table></div><p class=\"cota-aviso\">Peso = questões da matéria na prova × fator de desempenho (de 0,5 para quem acerta tudo a 1,5 para quem erra tudo; 1 sem dados). Um simulado completo por semana quando há pelo menos 6 horas de estudo.</p></details>";
}
function renderConfigPlano(p) {
  var dias = p ? p.dias_semana : [1, 2, 3, 4, 5];
  var data = p ? p.data_prova : (lerDataProva() || "");
  return '<div class="panel" style="max-width:620px;"><h2>' + (p ? "Alterar o plano" : "Montar meu plano") + "</h2>" +
    '<label class="pe-campo">Data da prova<input type="date" id="peData" value="' + esc(data) + '"></label>' +
    '<label class="pe-campo">Horas de estudo por dia<input type="number" id="peHoras" min="0.5" max="12" step="0.5" value="' + (p ? p.horas_dia : 2) + '"></label>' +
    '<div class="pe-campo">Dias da semana<div class="pe-dias">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      return '<label><input type="checkbox" data-pe-dia="' + d + '" ' + (dias.indexOf(d) >= 0 ? "checked" : "") + "> " + DIAS_SEMANA[d] + "</label>";
    }).join("") + "</div></div>" +
    '<div class="auth-msg err" id="peMsg"></div>' +
    '<div style="display:flex; gap:8px; flex-wrap:wrap;"><button class="btn primary" id="peGerar">' + (p ? "Salvar e refazer a agenda" : "Montar agenda") + "</button>" + (p ? '<button class="btn ghost" id="peCancelar">Cancelar</button>' : "") + "</div></div>";
}
function criarPlano(config) {
  var hoje = hojeISO();
  var anterior = pe.plano;
  var feitos = anterior ? anterior.agenda.filter(function (b) { return b.feito && b.data < hoje; }) : [];
  var agenda = feitos.concat(gerarAgenda(config, hoje, pesosDoPlano()).map(function (b) { b.id = "n" + Date.now().toString(36) + b.id; return b; }));
  pe.plano = { data_prova: config.data_prova, horas_dia: config.horas_dia, dias_semana: config.dias_semana, agenda: agenda };
  pe.editando = false; pe.semana = 0; pe.msg = "Agenda montada até a véspera da prova.";
  try { localStorage.setItem("lexunum.dataProva", config.data_prova); } catch (e) { }
  rastrear("plano_estudo_gerado", { horas_dia: config.horas_dia, dias: config.dias_semana.length });
  salvarPlanoEstudo();
}
function attachPlanoEstudoEvents() {
  var g = document.getElementById("peGerar");
  if (g) g.addEventListener("click", function () {
    var data = document.getElementById("peData").value;
    var horas = Number(document.getElementById("peHoras").value);
    var dias = Array.prototype.map.call(document.querySelectorAll("[data-pe-dia]:checked"), function (c) { return Number(c.dataset.peDia); });
    var msg = document.getElementById("peMsg");
    var faltam = diasAte(data);
    if (faltam == null || faltam < 1) { msg.textContent = "Informe uma data de prova futura."; return; }
    if (!(horas >= 0.5 && horas <= 12)) { msg.textContent = "Informe entre 0,5 e 12 horas por dia."; return; }
    if (!dias.length) { msg.textContent = "Escolha pelo menos um dia da semana."; return; }
    criarPlano({ data_prova: data, horas_dia: horas, dias_semana: dias.sort() });
    render();
  });
  var c = document.getElementById("peCancelar"); if (c) c.addEventListener("click", function () { pe.editando = false; render(); });
  var e = document.getElementById("peEditar"); if (e) e.addEventListener("click", function () { pe.editando = true; pe.msg = ""; render(); });
  var rf = document.getElementById("peRefazer"); if (rf) rf.addEventListener("click", function () { criarPlano(pe.plano); pe.msg = "Agenda refeita com o seu desempenho atual."; render(); });
  var rp = document.getElementById("peReprogramar"); if (rp) rp.addEventListener("click", function () { var n = reprogramarAtrasados(pe.plano, hojeISO()); pe.msg = n + " " + (n === 1 ? "bloco reprogramado" : "blocos reprogramados") + " para os próximos dias de estudo."; salvarPlanoEstudo(); render(); });
  var a = document.getElementById("peAnterior"); if (a) a.addEventListener("click", function () { pe.semana = Math.max(0, pe.semana - 1); render(); });
  var pr = document.getElementById("peProxima"); if (pr) pr.addEventListener("click", function () { pe.semana++; render(); });
  document.querySelectorAll("[data-pe-bloco]").forEach(function (cb) {
    cb.addEventListener("change", function () {
      var b = pe.plano.agenda.find(function (x) { return x.id === cb.dataset.peBloco; });
      if (b) { b.feito = cb.checked; salvarPlanoEstudo(); render(); }
    });
  });
}
