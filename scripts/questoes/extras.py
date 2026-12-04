from base import Q
PP = "Direito Processual Penal"
T = "Direito do Trabalho"
PT = "Direito Processual do Trabalho"
TR = "Direito Tributário"
E = "Direito Empresarial"
QUESTOES = [
Q(PP,"medio","O juiz das garantias, segundo o entendimento do STF nas ADIs 6.298, 6.299, 6.300 e 6.305:",[
 ("Foi declarado inconstitucional por completo.","Errada: o STF reconheceu a constitucionalidade do instituto, com interpretação conforme."),
 ("É obrigatório, e sua competência cessa com o oferecimento da denúncia.","Correta: o STF fixou o término da competência no oferecimento da denúncia, e não no recebimento."),
 ("Atua apenas após a sentença.","Errada: atua na fase investigativa."),
 ("Só se aplica aos crimes hediondos.","Errada: não há essa restrição.")],1,
 "O STF fixou prazo para implantação e excluiu processos de competência originária dos tribunais, do Júri, da violência doméstica e dos JECrims.",["CPP:3-B","CPP:3-C"]),
Q(PP,"medio","São impedidos de depor, salvo se, desobrigados pela parte interessada, quiserem dar o seu testemunho:",[
 ("As pessoas que, em razão de função, ministério, ofício ou profissão, devam guardar segredo.","Correta: art. 207 do CPP."),
 ("Os parentes do acusado.","Errada: eles podem recusar-se a depor (art. 206), o que é diferente de proibição."),
 ("Os menores de 14 anos.","Errada: depõem sem compromisso (art. 208)."),
 ("Os policiais que participaram da prisão.","Errada: podem depor normalmente.")],0,
 "Art. 206: faculdade de recusa. Art. 207: proibição, salvo desobrigação.",["CPP:206","CPP:207","CPP:208"]),
Q(PP,"dificil","Sobre as nulidades no processo penal, é correto:",[
 ("Nenhum ato será declarado nulo se da nulidade não resultar prejuízo para a acusação ou para a defesa.","Correta: art. 563 do CPP (pas de nullité sans grief)."),
 ("A falta de defesa constitui nulidade relativa.","Errada: constitui nulidade absoluta (Súmula 523 do STF)."),
 ("A parte pode arguir nulidade a que tenha dado causa.","Errada: é vedado (art. 565)."),
 ("Todas as nulidades podem ser arguidas a qualquer tempo, sem preclusão.","Errada: as relativas precluem (art. 572).")],0,
 "Súmula 523 do STF: a falta de defesa é nulidade absoluta; sua deficiência só anula se houver prova de prejuízo.",["CPP:563","CPP:565","CPP:572"]),
Q(T,"medio","O empregado poderá deixar de comparecer ao serviço sem prejuízo do salário:",[
 ("Por até 2 dias consecutivos, em caso de falecimento do cônjuge, ascendente, descendente, irmão ou pessoa que viva sob sua dependência econômica.","Correta: art. 473, I, da CLT."),
 ("Por 30 dias, em caso de casamento.","Errada: são até 3 dias consecutivos (art. 473, II)."),
 ("Por 10 dias por ano para tratar de assuntos particulares.","Errada: não há essa hipótese."),
 ("Por 1 dia a cada mês, sem justificativa.","Errada: não há essa hipótese.")],0,
 "O rol do art. 473 inclui doação de sangue, alistamento eleitoral, vestibular e acompanhamento de consultas.",["CLT:473"]),
Q(T,"medio","A equiparação salarial exige, entre outros requisitos:",[
 ("Trabalho de igual valor, prestado ao mesmo empregador, no mesmo estabelecimento empresarial, com diferença de tempo de serviço não superior a 4 anos e de tempo na função não superior a 2 anos.","Correta: art. 461, caput e § 1º, da CLT."),
 ("Apenas que os empregados tenham o mesmo cargo no papel.","Errada: vale a identidade de funções na realidade."),
 ("Que trabalhem na mesma região metropolitana.","Errada: após a Reforma, exige-se o mesmo estabelecimento."),
 ("Que o paradigma tenha sido contemporâneo por qualquer prazo, inclusive remoto.","Errada: a Reforma vedou a indicação de paradigmas remotos (art. 461, § 5º).")],0,
 "Plano de cargos e salários afasta a equiparação (art. 461, § 2º).",["CLT:461"]),
Q(T,"medio","Sobre o FGTS, na despedida sem justa causa, o empregador depositará na conta vinculada do trabalhador importância igual a:",[
 ("40% do montante de todos os depósitos realizados durante a vigência do contrato, atualizados monetariamente e acrescidos dos juros.","Correta: art. 18, § 1º, da Lei 8.036/1990."),
 ("20%, em qualquer caso.","Errada: 20% é na culpa recíproca, força maior ou distrato."),
 ("50%.","Errada: o percentual é de 40%."),
 ("10%.","Errada: o percentual é de 40%.")],0,
 "O depósito mensal é de 8% da remuneração (2% para o aprendiz).",[]),
Q(T,"dificil","O empregado eleito para cargo de direção de comissões internas de prevenção de acidentes (CIPA):",[
 ("Não tem estabilidade.","Errada: tem garantia de emprego (ADCT, art. 10, II, a)."),
 ("Tem vedada a dispensa arbitrária ou sem justa causa desde o registro de sua candidatura até 1 ano após o final de seu mandato.","Correta: ADCT, art. 10, II, a, e art. 165 da CLT."),
 ("Mantém a estabilidade mesmo com a extinção do estabelecimento.","Errada: Súmula 339, II, do TST."),
 ("Tem estabilidade de 5 anos.","Errada: o prazo é até 1 ano após o mandato.")],1,
 "O suplente da CIPA também goza da garantia (Súmula 339, I, do TST).",["CLT:165"]),
Q(T,"medio","Considera-se trabalho noturno urbano, para fins da CLT:",[
 ("O executado entre as 22 horas de um dia e as 5 horas do dia seguinte, com adicional de pelo menos 20% e hora reduzida de 52 minutos e 30 segundos.","Correta: art. 73 da CLT."),
 ("O executado entre 21 horas e 5 horas, para todos.","Errada: é o horário da lavoura rural (Lei 5.889/1973)."),
 ("O executado após 18 horas.","Errada: não corresponde à CLT."),
 ("O executado entre 22 e 6 horas, sem adicional.","Errada: há adicional mínimo de 20%.")],0,
 "Rural: lavoura 21h–5h, pecuária 20h–4h, adicional de 25%.",["CLT:73"]),
Q(PT,"medio","Na Justiça do Trabalho, a revelia não produz o efeito de presunção de veracidade quando:",[
 ("Havendo pluralidade de reclamados, algum deles contestar a ação.","Correta: art. 844, § 4º, I, da CLT."),
 ("O reclamado for microempresa.","Errada: não é hipótese legal."),
 ("O reclamado enviar preposto não empregado.","Errada: o preposto não precisa ser empregado (art. 843, § 3º)."),
 ("O valor da causa for superior a 40 salários mínimos.","Errada: não é hipótese legal.")],0,
 "Ainda que ausente o reclamado, presente o advogado, serão aceitos a contestação e os documentos (art. 844, § 5º).",["CLT:843","CLT:844"]),
Q(TR,"medio","A contribuição de melhoria:",[
 ("Pode ser cobrada em decorrência de obra pública que gere valorização imobiliária, tendo como limite total a despesa realizada e como limite individual o acréscimo de valor do imóvel.","Correta: art. 81 do CTN."),
 ("Independe de obra pública.","Errada: decorre de obra pública."),
 ("É de competência exclusiva da União.","Errada: é de competência comum."),
 ("Pode ser cobrada antes do início da obra.","Errada: pressupõe a valorização decorrente da obra.")],0,
 "Fato gerador: valorização imobiliária decorrente de obra pública.",["CTN:81","CF:145"]),
Q(E,"medio","Na falência, a sentença que decreta a quebra:",[
 ("Determina o vencimento antecipado das dívidas do devedor e dos sócios ilimitada e solidariamente responsáveis.","Correta: art. 77 da Lei 11.101/2005."),
 ("Não produz efeitos sobre as execuções em curso.","Errada: suspende as execuções (art. 99, V)."),
 ("Mantém o devedor na administração dos bens.","Errada: o falido é afastado (art. 103)."),
 ("É impugnável por apelação.","Errada: cabe agravo de instrumento (art. 100).")],0,
 "Da sentença que julga improcedente o pedido de falência cabe apelação (art. 100).",["LREF:77","LREF:99","LREF:100","LREF:103"]),
]
