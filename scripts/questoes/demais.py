from base import Q
DH = "Direitos Humanos"
CO = "Direito do Consumidor"
EC = "Direito da Criança e do Adolescente"
AM = "Direito Ambiental"
IN = "Direito Internacional"
FI = "Filosofia do Direito"
PR = "Direito Previdenciário"
QUESTOES = [
# ------------------------------------------------ DIREITOS HUMANOS
Q(DH,"facil","Os tratados e convenções internacionais sobre direitos humanos aprovados em cada Casa do Congresso Nacional, em dois turnos, por três quintos dos votos dos respectivos membros:",[
 ("Serão equivalentes às emendas constitucionais.","Correta: art. 5º, § 3º, da CF."),
 ("Terão status de lei ordinária.","Errada: com esse rito, equivalem a emendas."),
 ("Terão status supralegal, sempre.","Errada: o status supralegal é dos tratados de DH aprovados sem o rito especial."),
 ("Não produzem efeitos internos.","Errada: produzem efeitos.")],0,
 "Tratados de DH sem o rito do § 3º têm status supralegal (RE 466.343).",["CF:5"]),
Q(DH,"medio","A Convenção Americana sobre Direitos Humanos (Pacto de São José da Costa Rica):",[
 ("Admite a prisão civil do depositário infiel.","Errada: só admite a prisão por dívida alimentar (art. 7.7)."),
 ("Só permite a prisão civil por inadimplemento de obrigação alimentar.","Correta: art. 7.7 da CADH; Súmula Vinculante 25."),
 ("Foi incorporada com status de emenda constitucional.","Errada: tem status supralegal."),
 ("Não foi ratificada pelo Brasil.","Errada: foi promulgada pelo Decreto 678/1992.")],1,
 "Súmula Vinculante 25: é ilícita a prisão civil de depositário infiel, qualquer que seja a modalidade do depósito.",[]),
Q(DH,"medio","A Corte Interamericana de Direitos Humanos:",[
 ("Pode ser acionada diretamente por indivíduos.","Errada: só os Estados-partes e a Comissão podem submeter casos à Corte (art. 61 da CADH)."),
 ("Tem competência contenciosa em relação aos Estados que a reconheceram, e o Brasil a reconheceu em 1998.","Correta: art. 62 da CADH e Decreto Legislativo 89/1998."),
 ("Tem sede em Washington.","Errada: a sede é em San José, Costa Rica; a Comissão é que fica em Washington."),
 ("Emite apenas recomendações não vinculantes.","Errada: suas sentenças são obrigatórias.")],1,
 "Indivíduos peticionam à Comissão Interamericana (art. 44).",[]),
Q(DH,"medio","O incidente de deslocamento de competência para a Justiça Federal, nas hipóteses de grave violação de direitos humanos:",[
 ("Pode ser suscitado pelo Procurador-Geral da República perante o STJ, em qualquer fase do inquérito ou processo.","Correta: art. 109, § 5º, da CF."),
 ("É suscitado pelo ofendido perante o STF.","Errada: o legitimado é o PGR e o órgão julgador é o STJ."),
 ("É automático em crimes hediondos.","Errada: exige decisão do STJ."),
 ("Foi instituído pela Constituição de 1988 em sua redação original.","Errada: foi incluído pela EC 45/2004.")],0,
 "Requisitos: grave violação de DH, risco de descumprimento de obrigações internacionais e incapacidade das instâncias locais.",["CF:109"]),
Q(DH,"dificil","Sobre o sistema global de proteção dos direitos humanos, é correto:",[
 ("A Declaração Universal dos Direitos Humanos de 1948 é um tratado internacional ratificado pelos Estados.","Errada: foi adotada como resolução da Assembleia Geral da ONU."),
 ("A Declaração Universal foi adotada pela Assembleia Geral da ONU em 1948, e os Pactos de Direitos Civis e Políticos e de Direitos Econômicos, Sociais e Culturais foram adotados em 1966.","Correta: marcos do sistema global."),
 ("O Pacto de Direitos Civis e Políticos não foi ratificado pelo Brasil.","Errada: foi promulgado em 1992 (Decreto 592/1992)."),
 ("O Conselho de Direitos Humanos substituiu a Assembleia Geral.","Errada: substituiu a antiga Comissão de Direitos Humanos, em 2006.")],1,
 "A Carta Internacional de Direitos Humanos reúne a DUDH e os dois Pactos de 1966.",[]),
Q(DH,"medio","O controle de convencionalidade:",[
 ("É a verificação da compatibilidade das normas internas com os tratados de direitos humanos ratificados pelo Estado.","Correta: conceito consolidado pela Corte IDH (caso Almonacid Arellano, 2006)."),
 ("Só pode ser feito pela Corte Interamericana.","Errada: deve ser exercido também pelos juízes nacionais."),
 ("Confunde-se com o controle de constitucionalidade.","Errada: o parâmetro é o tratado, não a Constituição."),
 ("Não é admitido no Brasil.","Errada: o CNJ editou a Recomendação 123/2022 sobre o tema.")],0,
 "O parâmetro de controle são os tratados de DH e a jurisprudência da Corte IDH.",[]),
Q(DH,"medio","Segundo a Convenção sobre os Direitos das Pessoas com Deficiência, incorporada com status de emenda constitucional:",[
 ("A deficiência resulta da interação entre pessoas com impedimentos e as barreiras que impedem sua participação plena na sociedade.","Correta: modelo social, adotado no preâmbulo e no art. 1º da Convenção."),
 ("A deficiência é apenas uma condição médica do indivíduo.","Errada: a Convenção adota o modelo social."),
 ("Foi aprovada como lei ordinária.","Errada: foi o primeiro tratado aprovado pelo rito do art. 5º, § 3º."),
 ("Afasta a capacidade civil plena das pessoas com deficiência.","Errada: a LBI afirmou a capacidade plena (art. 6º da Lei 13.146/2015).")],0,
 "Decreto Legislativo 186/2008 e Decreto 6.949/2009.",[]),
Q(DH,"facil","São características dos direitos humanos:",[
 ("Universalidade, indivisibilidade, interdependência e inalienabilidade.","Correta: Declaração e Programa de Ação de Viena (1993)."),
 ("Relatividade cultural absoluta e disponibilidade.","Errada: são universais e inalienáveis."),
 ("Hierarquia rígida entre gerações de direitos.","Errada: são indivisíveis e interdependentes."),
 ("Taxatividade.","Errada: o rol é aberto (art. 5º, § 2º, da CF).")],0,
 "Viena 1993: todos os direitos humanos são universais, indivisíveis, interdependentes e inter-relacionados.",["CF:5"]),
Q(DH,"medio","No caso Ximenes Lopes vs. Brasil (2006), a Corte Interamericana:",[
 ("Absolveu o Brasil.","Errada: o Brasil foi condenado."),
 ("Proferiu a primeira condenação do Brasil, por violações relacionadas à morte de paciente com deficiência mental em clínica conveniada ao SUS.","Correta: primeira sentença condenatória contra o Brasil na Corte IDH."),
 ("Tratou da Lei de Anistia.","Errada: o tema foi do caso Gomes Lund (2010)."),
 ("Tratou de violência doméstica.","Errada: o caso Maria da Penha tramitou na Comissão IDH.")],1,
 "O caso Maria da Penha resultou em relatório da Comissão (2001), que impulsionou a Lei 11.340/2006.",[]),
Q(DH,"dificil","Sobre a Lei Maria da Penha (Lei 11.340/2006), é correto:",[
 ("Aplica-se somente quando o agressor for homem.","Errada: o sujeito ativo pode ser mulher; o foco é a violência baseada no gênero."),
 ("As medidas protetivas de urgência podem ser concedidas independentemente da tipificação penal da violência, do ajuizamento de ação penal ou cível, da existência de inquérito ou do registro de boletim de ocorrência.","Correta: art. 19, § 5º, da Lei 11.340/2006."),
 ("Admite a aplicação de pena de cesta básica.","Errada: é vedada (art. 17)."),
 ("Permite a transação penal.","Errada: a Lei 9.099/1995 não se aplica (art. 41).")],1,
 "As medidas protetivas vigoram enquanto persistir risco (art. 19, § 6º).",["LMP:17","LMP:19","LMP:41"]),
Q(DH,"medio","O Estatuto da Igualdade Racial (Lei 12.288/2010) define população negra como:",[
 ("O conjunto de pessoas que se autodeclaram pretas e pardas, conforme o quesito cor ou raça usado pelo IBGE.","Correta: art. 1º, parágrafo único, IV, da Lei 12.288/2010."),
 ("Somente as pessoas que se autodeclaram pretas.","Errada: inclui pretos e pardos."),
 ("As pessoas identificadas por comissão estatal, sem autodeclaração.","Errada: o critério é a autodeclaração."),
 ("Quem comprove ascendência africana documentalmente.","Errada: não é o critério legal.")],0,
 "O STF validou as cotas raciais e as comissões de heteroidentificação como complemento (ADC 41).",[]),
Q(DH,"medio","O direito à igualdade material admite:",[
 ("Ações afirmativas, como cotas raciais em universidades e concursos.","Correta: ADPF 186 e ADC 41 do STF."),
 ("Apenas a igualdade formal perante a lei.","Errada: a CF consagra também a igualdade material."),
 ("Discriminações arbitrárias para fins orçamentários.","Errada: discriminações arbitrárias são vedadas."),
 ("Somente medidas de caráter permanente.","Errada: ações afirmativas são, em regra, temporárias.")],0,
 "Igualdade material: tratar desigualmente os desiguais na medida de sua desigualdade.",["CF:5"]),

# ------------------------------------------------ CONSUMIDOR
Q(CO,"facil","Consumidor, segundo o CDC, é:",[
 ("Toda pessoa física ou jurídica que adquire ou utiliza produto ou serviço como destinatário final.","Correta: art. 2º do CDC."),
 ("Apenas a pessoa física.","Errada: pessoa jurídica também pode ser consumidora."),
 ("Somente quem paga pelo produto.","Errada: quem utiliza também é consumidor."),
 ("Qualquer empresário que revende produtos.","Errada: o revendedor não é destinatário final.")],0,
 "O STJ adota a teoria finalista mitigada, admitindo vulnerabilidade da PJ.",["CDC:2","CDC:17","CDC:29"]),
Q(CO,"medio","O prazo de arrependimento nas contratações fora do estabelecimento comercial é de:",[
 ("7 dias, a contar da assinatura ou do recebimento do produto ou serviço.","Correta: art. 49 do CDC."),
 ("30 dias.","Errada: é o prazo de reclamação de vícios aparentes de produtos não duráveis."),
 ("15 dias.","Errada: o prazo é de 7 dias."),
 ("90 dias.","Errada: é o prazo para vícios de produtos duráveis.")],0,
 "Os valores pagos devem ser devolvidos de imediato e monetariamente atualizados.",["CDC:49"]),
Q(CO,"medio","O direito de reclamar pelos vícios aparentes ou de fácil constatação caduca em:",[
 ("30 dias, para produtos e serviços não duráveis, e 90 dias, para os duráveis.","Correta: art. 26 do CDC."),
 ("5 anos, em qualquer caso.","Errada: 5 anos é a prescrição do fato do produto (art. 27)."),
 ("1 ano.","Errada: não corresponde ao CDC."),
 ("7 dias.","Errada: é o prazo de arrependimento.")],0,
 "Vício oculto: prazo inicia quando evidenciado o defeito (art. 26, § 3º).",["CDC:26","CDC:27"]),
Q(CO,"dificil","Na responsabilidade pelo fato do produto, o comerciante:",[
 ("Responde sempre solidariamente com o fabricante.","Errada: responde subsidiariamente nas hipóteses do art. 13."),
 ("É igualmente responsável quando o fabricante não puder ser identificado ou quando não conservar adequadamente os produtos perecíveis.","Correta: art. 13 do CDC."),
 ("Nunca responde.","Errada: responde nas hipóteses do art. 13."),
 ("Responde subjetivamente.","Errada: a responsabilidade é objetiva.")],1,
 "No vício do produto, há solidariedade de todos os fornecedores (art. 18).",["CDC:12","CDC:13","CDC:18"]),
Q(CO,"medio","A inversão do ônus da prova no CDC:",[
 ("É automática em toda relação de consumo.","Errada: é ope judicis, a critério do juiz (art. 6º, VIII)."),
 ("Pode ser deferida pelo juiz quando for verossímil a alegação ou quando o consumidor for hipossuficiente.","Correta: art. 6º, VIII, do CDC."),
 ("Só ocorre em ações coletivas.","Errada: aplica-se às individuais."),
 ("Depende de requerimento do Ministério Público.","Errada: depende de decisão judicial.")],1,
 "É regra de instrução, devendo ser decidida preferencialmente no saneamento (STJ).",["CDC:6"]),
Q(CO,"medio","São consideradas práticas abusivas:",[
 ("Condicionar o fornecimento de produto ao fornecimento de outro produto (venda casada).","Correta: art. 39, I, do CDC."),
 ("Conceder descontos a clientes fidelizados.","Errada: não é abusivo por si só."),
 ("Exigir pagamento à vista com desconto.","Errada: a diferenciação de preço por forma de pagamento é permitida (Lei 13.455/2017)."),
 ("Oferecer garantia contratual além da legal.","Errada: é permitido (art. 50).")],0,
 "Produto enviado sem solicitação equipara-se a amostra grátis (art. 39, parágrafo único).",["CDC:39"]),
Q(CO,"medio","São nulas de pleno direito as cláusulas contratuais que:",[
 ("Impossibilitem, exonerem ou atenuem a responsabilidade do fornecedor por vícios de qualquer natureza.","Correta: art. 51, I, do CDC."),
 ("Estabeleçam o foro do domicílio do consumidor.","Errada: favorece o consumidor."),
 ("Prevejam multa moratória de 2%.","Errada: é o limite legal (art. 52, § 1º)."),
 ("Permitam a liquidação antecipada do débito.","Errada: é direito do consumidor (art. 52, § 2º).")],0,
 "A nulidade de uma cláusula não invalida o contrato, salvo ônus excessivo (art. 51, § 2º).",["CDC:51","CDC:52"]),
Q(CO,"medio","O superendividamento, na Lei 14.181/2021, é:",[
 ("A impossibilidade manifesta de o consumidor pessoa natural, de boa-fé, pagar a totalidade de suas dívidas de consumo, exigíveis e vincendas, sem comprometer seu mínimo existencial.","Correta: art. 54-A, § 1º, do CDC."),
 ("Qualquer inadimplência de pessoa jurídica.","Errada: o conceito se refere a pessoa natural."),
 ("A situação de quem contrai dívidas com dolo de não pagar.","Errada: exige boa-fé."),
 ("Aplicável a dívidas de crédito rural e financiamento imobiliário com garantia real.","Errada: estão excluídas do processo de repactuação (art. 104-A, § 1º).")],0,
 "O processo de repactuação prevê plano de pagamento em até 5 anos (art. 104-A).",["CDC:54-A","CDC:104-A"]),

# ------------------------------------------------ ECA
Q(EC,"facil","Considera-se criança, para os efeitos do ECA:",[
 ("A pessoa até 12 anos de idade incompletos.","Correta: art. 2º do ECA."),
 ("A pessoa até 14 anos.","Errada: 12 anos incompletos."),
 ("A pessoa até 18 anos.","Errada: entre 12 e 18 anos é adolescente."),
 ("A pessoa até 10 anos.","Errada: o limite é 12 anos incompletos.")],0,
 "Excepcionalmente, aplica-se o ECA a pessoas entre 18 e 21 anos (art. 2º, parágrafo único).",["ECA:2"]),
Q(EC,"medio","Ao ato infracional praticado por criança corresponderão:",[
 ("Medidas socioeducativas, como internação.","Errada: crianças recebem apenas medidas de proteção (art. 105)."),
 ("As medidas de proteção previstas no art. 101 do ECA.","Correta: art. 105 do ECA."),
 ("Penas restritivas de direitos.","Errada: não se aplicam penas."),
 ("Advertência apenas.","Errada: advertência é medida socioeducativa.")],1,
 "Adolescentes: medidas socioeducativas (art. 112).",["ECA:101","ECA:105","ECA:112"]),
Q(EC,"medio","A internação do adolescente:",[
 ("Pode ultrapassar 3 anos em casos graves.","Errada: em nenhuma hipótese excede 3 anos (art. 121, § 3º)."),
 ("Não comporta prazo determinado, devendo sua manutenção ser reavaliada, mediante decisão fundamentada, no máximo a cada 6 meses.","Correta: art. 121, § 2º, do ECA."),
 ("Pode ser aplicada por ato infracional sem violência, na primeira infração.","Errada: as hipóteses são taxativas (art. 122)."),
 ("Estende-se até os 25 anos.","Errada: a liberação é compulsória aos 21 anos (art. 121, § 5º).")],1,
 "Súmula 492 do STJ: ato análogo ao tráfico não conduz obrigatoriamente à internação.",["ECA:121","ECA:122"]),
Q(EC,"medio","Sobre a adoção no ECA, é correto:",[
 ("Os avós podem adotar o neto.","Errada: é vedada a adoção por ascendentes e irmãos (art. 42, § 1º)."),
 ("O adotante há de ser, pelo menos, 16 anos mais velho do que o adotando.","Correta: art. 42, § 3º, do ECA."),
 ("É revogável.","Errada: a adoção é irrevogável (art. 39, § 1º)."),
 ("Pode ser feita por procuração.","Errada: é vedada (art. 39, § 2º).")],1,
 "Podem adotar os maiores de 18 anos, independentemente do estado civil (art. 42).",["ECA:39","ECA:42"]),
Q(EC,"medio","O Conselho Tutelar:",[
 ("É órgão jurisdicional.","Errada: é órgão não jurisdicional (art. 131)."),
 ("É órgão permanente e autônomo, não jurisdicional, encarregado de zelar pelo cumprimento dos direitos da criança e do adolescente.","Correta: art. 131 do ECA."),
 ("Pode aplicar medidas socioeducativas.","Errada: só o juiz aplica medidas socioeducativas."),
 ("Tem membros nomeados pelo prefeito.","Errada: os conselheiros são escolhidos pela comunidade local.")],1,
 "Cada Município e região administrativa do DF terão, no mínimo, um Conselho Tutelar com 5 membros (art. 132).",["ECA:131","ECA:132"]),
Q(EC,"dificil","A remissão no ECA:",[
 ("Implica necessariamente o reconhecimento da responsabilidade.","Errada: não implica reconhecimento (art. 127)."),
 ("Pode ser concedida pelo Ministério Público antes de iniciado o procedimento judicial, como forma de exclusão do processo.","Correta: art. 126 do ECA."),
 ("Pode incluir a internação.","Errada: não pode incluir semiliberdade ou internação (art. 127)."),
 ("Só pode ser concedida pelo juiz.","Errada: o MP pode concedê-la antes do processo.")],1,
 "Após iniciado o procedimento, a remissão é concedida pela autoridade judiciária, como suspensão ou extinção do processo.",["ECA:126","ECA:127"]),
Q(EC,"medio","É proibido qualquer trabalho a menores de:",[
 ("16 anos, salvo na condição de aprendiz, a partir de 14 anos.","Correta: art. 7º, XXXIII, da CF e art. 60 do ECA."),
 ("14 anos, sem exceção.","Errada: a regra é 16 anos, com aprendizagem a partir de 14."),
 ("18 anos.","Errada: 18 anos é o limite para trabalho noturno, perigoso ou insalubre."),
 ("12 anos.","Errada: não corresponde à CF.")],0,
 "Trabalho noturno, perigoso ou insalubre: vedado a menores de 18 anos.",["CF:7","ECA:60"]),
Q(EC,"medio","A apuração de ato infracional atribuído a adolescente internado provisoriamente deve ser concluída no prazo máximo de:",[
 ("45 dias.","Correta: arts. 108 e 183 do ECA."),
 ("90 dias.","Errada: o prazo é de 45 dias."),
 ("30 dias.","Errada: o prazo é de 45 dias."),
 ("120 dias.","Errada: o prazo é de 45 dias.")],0,
 "A internação provisória não pode exceder 45 dias.",["ECA:108","ECA:183"]),

# ------------------------------------------------ AMBIENTAL
Q(AM,"facil","Pelo princípio do poluidor-pagador:",[
 ("O poluidor tem direito de poluir mediante pagamento.","Errada: o princípio não autoriza a poluição."),
 ("Impõe-se ao poluidor a obrigação de recuperar e/ou indenizar os danos causados.","Correta: art. 4º, VII, da Lei 6.938/1981."),
 ("Apenas o Estado arca com os custos ambientais.","Errada: internaliza os custos ao poluidor."),
 ("Só se aplica a pessoas jurídicas.","Errada: aplica-se a qualquer poluidor.")],1,
 "Internalização das externalidades negativas.",["L6938:4"]),
Q(AM,"medio","A responsabilidade civil por dano ambiental é:",[
 ("Subjetiva.","Errada: é objetiva (art. 14, § 1º, da Lei 6.938/1981)."),
 ("Objetiva, informada pela teoria do risco integral, não admitindo excludentes como caso fortuito e força maior.","Correta: STJ, Tema 681 e Tema 707."),
 ("Prescritível em 5 anos.","Errada: a reparação civil é imprescritível (Tema 999 do STF)."),
 ("Exclusiva do poluidor direto.","Errada: alcança o poluidor indireto.")],1,
 "As obrigações ambientais são propter rem (Súmula 623 do STJ).",["L6938:14"]),
Q(AM,"medio","A Constituição exige, para instalação de obra ou atividade potencialmente causadora de significativa degradação do meio ambiente:",[
 ("Estudo prévio de impacto ambiental, a que se dará publicidade.","Correta: art. 225, § 1º, IV, da CF."),
 ("Apenas alvará municipal.","Errada: exige EIA."),
 ("Autorização do Congresso Nacional, sempre.","Errada: não é regra geral."),
 ("Estudo sigiloso.","Errada: deve-se dar publicidade.")],0,
 "O EIA/RIMA é exigido para atividades de significativo impacto.",["CF:225"]),
Q(AM,"medio","Nos crimes ambientais, a pessoa jurídica:",[
 ("Não pode ser responsabilizada penalmente.","Errada: há previsão constitucional (art. 225, § 3º) e legal (art. 3º da Lei 9.605/1998)."),
 ("Pode ser responsabilizada penalmente independentemente da responsabilização concomitante da pessoa física.","Correta: STF, RE 548.181, afastando a dupla imputação obrigatória."),
 ("Só responde se o dirigente for condenado.","Errada: a dupla imputação não é exigida."),
 ("Pode receber pena privativa de liberdade.","Errada: recebe multa, restritivas de direitos e prestação de serviços (art. 21).")],1,
 "Penas da PJ: multa, restritivas de direitos e prestação de serviços à comunidade.",["L9605:3","L9605:21","CF:225"]),
Q(AM,"medio","Segundo o Código Florestal (Lei 12.651/2012), Área de Preservação Permanente é:",[
 ("Área protegida, coberta ou não por vegetação nativa, com a função ambiental de preservar os recursos hídricos, a paisagem, a estabilidade geológica e a biodiversidade.","Correta: art. 3º, II, da Lei 12.651/2012."),
 ("Área localizada no interior de propriedade rural destinada apenas ao uso econômico sustentável.","Errada: é o conceito de Reserva Legal (art. 3º, III)."),
 ("Somente área coberta por vegetação nativa.","Errada: pode ser coberta ou não."),
 ("Área de domínio exclusivamente público.","Errada: pode estar em propriedade privada.")],0,
 "APP ≠ Reserva Legal.",[]),
Q(AM,"dificil","As unidades de conservação do grupo de Proteção Integral (Lei 9.985/2000) incluem:",[
 ("Estação Ecológica, Reserva Biológica, Parque Nacional, Monumento Natural e Refúgio de Vida Silvestre.","Correta: art. 8º da Lei 9.985/2000."),
 ("Área de Proteção Ambiental e Floresta Nacional.","Errada: são de Uso Sustentável (art. 14)."),
 ("Reserva Extrativista e Reserva de Fauna.","Errada: são de Uso Sustentável."),
 ("Reserva Particular do Patrimônio Natural.","Errada: é de Uso Sustentável.")],0,
 "Proteção Integral: uso indireto. Uso Sustentável: compatibiliza conservação e uso.",[]),
Q(AM,"medio","A competência para licenciamento ambiental, segundo a LC 140/2011:",[
 ("Pertence sempre à União.","Errada: é distribuída entre os entes."),
 ("Os empreendimentos são licenciados por um único ente federativo.","Correta: art. 13 da LC 140/2011."),
 ("Exige licença de todos os entes simultaneamente.","Errada: há licenciamento por um único ente."),
 ("É exclusiva dos Municípios.","Errada: Municípios licenciam impacto local.")],1,
 "Os demais entes podem se manifestar de forma não vinculante.",[]),
Q(AM,"medio","O meio ambiente ecologicamente equilibrado é, segundo a CF:",[
 ("Bem de uso comum do povo e essencial à sadia qualidade de vida, impondo-se ao Poder Público e à coletividade o dever de defendê-lo e preservá-lo para as presentes e futuras gerações.","Correta: art. 225, caput, da CF."),
 ("Bem dominical do Estado.","Errada: é bem de uso comum do povo."),
 ("Responsabilidade exclusiva do Poder Público.","Errada: também da coletividade."),
 ("Direito apenas das presentes gerações.","Errada: inclui as futuras (solidariedade intergeracional).")],0,
 "Direito de terceira dimensão.",["CF:225"]),

# ------------------------------------------------ INTERNACIONAL
Q(IN,"facil","Segundo a LINDB, a lei do país em que domiciliada a pessoa determina:",[
 ("As regras sobre o começo e o fim da personalidade, o nome, a capacidade e os direitos de família.","Correta: art. 7º da LINDB."),
 ("A forma dos contratos celebrados no exterior.","Errada: a qualificação e regência das obrigações seguem a lei do local da constituição (art. 9º)."),
 ("Os bens imóveis situados em qualquer país.","Errada: os bens seguem a lei do país em que situados (art. 8º)."),
 ("A sucessão de bens de estrangeiros no Brasil, sempre.","Errada: aplica-se a lei mais favorável ao cônjuge ou filhos brasileiros (art. 10, § 1º).")],0,
 "O Brasil adota o critério do domicílio para o estatuto pessoal.",["LINDB:7","LINDB:8","LINDB:9","LINDB:10"]),
Q(IN,"medio","A homologação de sentença estrangeira no Brasil compete:",[
 ("Ao Superior Tribunal de Justiça.","Correta: art. 105, I, i, da CF."),
 ("Ao Supremo Tribunal Federal.","Errada: a competência passou ao STJ com a EC 45/2004."),
 ("Ao juiz federal de primeiro grau.","Errada: ao juiz federal compete a execução após a homologação (art. 109, X)."),
 ("Ao Ministério das Relações Exteriores.","Errada: é competência jurisdicional.")],0,
 "A sentença estrangeira de divórcio consensual dispensa homologação (art. 961, § 5º, do CPC).",["CF:105","CF:109","CPC:961"]),
Q(IN,"medio","Segundo a Convenção de Viena sobre Direito dos Tratados (1969):",[
 ("Um Estado pode invocar disposições de seu direito interno para justificar o inadimplemento de um tratado.","Errada: é vedado (art. 27)."),
 ("Todo tratado em vigor obriga as partes e deve ser cumprido por elas de boa-fé (pacta sunt servanda).","Correta: art. 26 da Convenção de Viena."),
 ("Tratados só podem ser celebrados entre Estados e indivíduos.","Errada: são celebrados entre sujeitos de DIP."),
 ("Normas de jus cogens podem ser derrogadas por tratado.","Errada: tratado conflitante com jus cogens é nulo (art. 53).")],1,
 "O Brasil promulgou a Convenção pelo Decreto 7.030/2009.",[]),
Q(IN,"medio","Sobre a nacionalidade brasileira, são brasileiros natos:",[
 ("Os nascidos no estrangeiro de pai ou mãe brasileira, desde que registrados em repartição brasileira competente ou venham a residir no Brasil e optem, a qualquer tempo, depois de atingida a maioridade, pela nacionalidade brasileira.","Correta: art. 12, I, c, da CF."),
 ("Os estrangeiros residentes há 15 anos no Brasil.","Errada: podem se naturalizar (art. 12, II, b)."),
 ("Os nascidos no Brasil de pais estrangeiros a serviço de seu país.","Errada: estão excluídos (art. 12, I, a)."),
 ("Os portugueses com residência permanente.","Errada: recebem os direitos inerentes ao brasileiro, mas não são natos.")],0,
 "A EC 131/2023 alterou as regras de perda da nacionalidade.",["CF:12"]),
Q(IN,"dificil","A extradição:",[
 ("Pode ser concedida para brasileiro nato.","Errada: o nato nunca será extraditado (art. 5º, LI)."),
 ("Do brasileiro naturalizado é admitida em caso de crime comum praticado antes da naturalização ou de comprovado envolvimento em tráfico ilícito de entorpecentes.","Correta: art. 5º, LI, da CF."),
 ("É admitida por crime político ou de opinião.","Errada: é vedada (art. 5º, LII)."),
 ("Compete ao STJ julgar.","Errada: compete ao STF (art. 102, I, g).")],1,
 "Lei de Migração (Lei 13.445/2017) regula o procedimento.",["CF:5","CF:102"]),
Q(IN,"medio","O asilo político e o refúgio:",[
 ("São institutos idênticos.","Errada: são distintos."),
 ("Distinguem-se porque o refúgio se baseia em fundado temor de perseguição por raça, religião, nacionalidade, grupo social ou opiniões políticas, ou grave e generalizada violação de direitos humanos, com regime da Lei 9.474/1997.","Correta: art. 1º da Lei 9.474/1997."),
 ("O asilo depende de reconhecimento pelo CONARE.","Errada: o CONARE decide o refúgio."),
 ("O refúgio é ato discricionário do Presidente.","Errada: o refúgio tem natureza declaratória.")],1,
 "O asilo é princípio das relações internacionais do Brasil (art. 4º, X, da CF).",["CF:4"]),
Q(IN,"medio","A Corte Internacional de Justiça:",[
 ("Julga indivíduos por crimes de guerra.","Errada: isso compete ao Tribunal Penal Internacional."),
 ("É o principal órgão judiciário das Nações Unidas e julga litígios entre Estados.","Correta: art. 92 da Carta da ONU e art. 34 do Estatuto da CIJ."),
 ("Tem sede em Genebra.","Errada: tem sede na Haia."),
 ("Tem jurisdição obrigatória sobre todos os Estados.","Errada: depende de consentimento.")],1,
 "O TPI julga indivíduos por genocídio, crimes contra a humanidade, de guerra e de agressão.",[]),
Q(IN,"medio","O Brasil se submete à jurisdição do Tribunal Penal Internacional:",[
 ("Por adesão ao Estatuto de Roma, conforme previsto na Constituição.","Correta: art. 5º, § 4º, da CF."),
 ("Somente para crimes cometidos por estrangeiros.","Errada: não há essa limitação."),
 ("De forma primária, afastando a jurisdição nacional.","Errada: a jurisdição do TPI é complementar."),
 ("Mediante prévia aprovação do STF em cada caso.","Errada: não há essa exigência.")],0,
 "Princípio da complementaridade: o TPI atua quando o Estado não quer ou não pode julgar.",["CF:5"]),

# ------------------------------------------------ FILOSOFIA DO DIREITO
Q(FI,"medio","Para Hans Kelsen, na Teoria Pura do Direito:",[
 ("O direito deve ser estudado a partir de juízos de valor morais.","Errada: Kelsen buscava purificar a ciência jurídica de elementos morais e sociológicos."),
 ("A validade das normas decorre de uma norma fundamental pressuposta, que fecha o sistema escalonado.","Correta: a Grundnorm é o fundamento de validade do ordenamento."),
 ("O direito natural é superior ao direito positivo.","Errada: Kelsen é positivista."),
 ("Toda norma injusta é inválida.","Errada: validade não depende de justiça.")],1,
 "Estrutura escalonada (pirâmide) e norma fundamental hipotética.",[]),
Q(FI,"medio","Na obra de Aristóteles, a justiça distributiva:",[
 ("Baseia-se na igualdade aritmética nas trocas.","Errada: essa é a justiça corretiva ou comutativa."),
 ("Distribui honras e bens segundo uma proporção geométrica, conforme o mérito de cada um.","Correta: Ética a Nicômaco, Livro V."),
 ("Nega a existência de mérito.","Errada: considera o mérito."),
 ("É a mesma que a equidade.","Errada: a equidade corrige a generalidade da lei.")],1,
 "A equidade (epieikeia) é a correção da lei onde ela falha por sua generalidade.",[]),
Q(FI,"dificil","Para Ronald Dworkin, em críticas ao positivismo de Hart:",[
 ("O direito é composto apenas de regras, aplicáveis na forma tudo-ou-nada.","Errada: Dworkin sustenta que o direito também é composto por princípios."),
 ("Os princípios têm dimensão de peso, e o juiz não possui discricionariedade forte nos casos difíceis, havendo uma resposta correta.","Correta: tese da única resposta correta e do juiz Hércules."),
 ("O juiz cria livremente o direito nos casos difíceis.","Errada: é a tese de Hart que Dworkin combate."),
 ("A moral é irrelevante para o direito.","Errada: Dworkin integra moral e direito na interpretação.")],1,
 "Direito como integridade e romance em cadeia.",[]),
Q(FI,"medio","Para Robert Alexy, os princípios são:",[
 ("Mandamentos de otimização, que ordenam que algo seja realizado na maior medida possível, dentro das possibilidades jurídicas e fáticas.","Correta: Teoria dos Direitos Fundamentais."),
 ("Normas aplicadas por subsunção, no modo tudo-ou-nada.","Errada: essa é a característica das regras."),
 ("Meras recomendações sem força normativa.","Errada: princípios são normas."),
 ("Sempre hierarquicamente superiores às regras.","Errada: a distinção é qualitativa.")],0,
 "A colisão de princípios resolve-se pela ponderação (proporcionalidade).",[]),
Q(FI,"medio","Para John Rawls, os princípios de justiça seriam escolhidos:",[
 ("Pelos mais fortes, segundo o mérito.","Errada: não corresponde à teoria."),
 ("Na posição original, sob o véu da ignorância.","Correta: Uma Teoria da Justiça (1971)."),
 ("Pela maximização da utilidade total.","Errada: Rawls critica o utilitarismo."),
 ("Pela vontade do soberano.","Errada: não corresponde.")],1,
 "Princípio da liberdade igual e princípio da diferença.",[]),
Q(FI,"facil","O jusnaturalismo sustenta, em linhas gerais, que:",[
 ("Existe um direito anterior e superior ao direito positivo, fundado na natureza, na razão ou em Deus.","Correta: tese central do direito natural."),
 ("Só é direito o que o Estado positivou.","Errada: essa é a tese positivista."),
 ("O direito é apenas o que os tribunais decidem.","Errada: é tese do realismo jurídico."),
 ("Não há relação entre direito e moral.","Errada: o jusnaturalismo vincula direito e moral.")],0,
 "Vertentes: cosmológica, teológica e racionalista.",[]),
Q(FI,"medio","A fórmula de Radbruch afirma que:",[
 ("Toda lei positiva deve ser aplicada, ainda que extremamente injusta.","Errada: a fórmula admite exceção."),
 ("O direito positivo prevalece mesmo injusto, salvo quando a contradição com a justiça atinge grau insuportável, caso em que a lei injusta deve ceder à justiça.","Correta: a injustiça extrema não é direito."),
 ("O direito é composto apenas de princípios.","Errada: não é a tese."),
 ("A segurança jurídica é irrelevante.","Errada: a regra geral prestigia a segurança.")],1,
 "A fórmula foi utilizada nos julgamentos pós-nazismo e da Alemanha reunificada.",[]),
Q(FI,"medio","Para Miguel Reale, a teoria tridimensional do direito concebe o direito como:",[
 ("Apenas norma.","Errada: é visão unidimensional."),
 ("Integração dinâmica de fato, valor e norma.","Correta: teoria tridimensional."),
 ("Apenas fato social.","Errada: é visão sociológica."),
 ("Apenas valor de justiça.","Errada: é visão jusnaturalista.")],1,
 "Dialética de complementaridade entre fato, valor e norma.",[]),

# ------------------------------------------------ PREVIDENCIÁRIO
Q(PR,"facil","A seguridade social compreende:",[
 ("Saúde, previdência social e assistência social.","Correta: art. 194 da CF."),
 ("Apenas previdência social.","Errada: é mais ampla."),
 ("Educação, saúde e previdência.","Errada: educação não integra a seguridade."),
 ("Previdência pública e privada.","Errada: não corresponde ao art. 194.")],0,
 "Saúde: direito de todos. Previdência: contributiva. Assistência: a quem dela necessitar.",["CF:194"]),
Q(PR,"medio","Após a EC 103/2019, a aposentadoria programada no RGPS exige do segurado homem urbano:",[
 ("65 anos de idade e 20 anos de contribuição.","Correta: art. 201, § 7º, I, da CF e art. 19 da EC 103/2019."),
 ("60 anos e 15 anos de contribuição.","Errada: para a mulher, 62 anos e 15 de contribuição."),
 ("35 anos de contribuição, sem idade mínima.","Errada: a aposentadoria por tempo sem idade mínima foi extinta."),
 ("70 anos de idade.","Errada: não corresponde.")],0,
 "Mulher: 62 anos e 15 anos de contribuição.",["CF:201"]),
Q(PR,"medio","O benefício de prestação continuada (BPC/LOAS):",[
 ("É benefício previdenciário contributivo.","Errada: é assistencial."),
 ("Garante um salário mínimo mensal à pessoa com deficiência e ao idoso com 65 anos ou mais que comprovem não possuir meios de prover a própria manutenção.","Correta: art. 203, V, da CF e art. 20 da Lei 8.742/1993."),
 ("Gera pensão por morte.","Errada: não gera pensão."),
 ("Exige 15 anos de contribuição.","Errada: independe de contribuição.")],1,
 "O critério de 1/4 do salário mínimo per capita não é absoluto (Tema 27 do STF).",["CF:203"]),
Q(PR,"medio","O auxílio por incapacidade temporária, em regra, exige carência de:",[
 ("12 contribuições mensais.","Correta: art. 25, I, da Lei 8.213/1991."),
 ("180 contribuições.","Errada: é a carência da aposentadoria programada."),
 ("10 contribuições.","Errada: o prazo de 10 meses era a carência do salário-maternidade da contribuinte individual, afastada pelo STF."),
 ("Nenhuma, em qualquer caso.","Errada: a dispensa ocorre apenas nas hipóteses do art. 26.")],0,
 "Acidente de qualquer natureza e doenças graves listadas dispensam carência.",["LBPS:25","LBPS:26"]),
Q(PR,"medio","São dependentes do segurado de primeira classe:",[
 ("O cônjuge, a companheira, o companheiro e o filho não emancipado menor de 21 anos ou inválido ou com deficiência intelectual, mental ou grave.","Correta: art. 16, I, da Lei 8.213/1991."),
 ("Os pais.","Errada: são segunda classe."),
 ("O irmão menor de 21 anos.","Errada: é terceira classe."),
 ("Qualquer parente que dependa economicamente.","Errada: o rol é taxativo.")],0,
 "A dependência econômica da primeira classe é presumida (art. 16, § 4º).",["LBPS:16"]),
Q(PR,"dificil","A pensão por morte, após a EC 103/2019:",[
 ("Corresponde a 100% da aposentadoria do falecido, em qualquer caso.","Errada: há cota familiar de 50% acrescida de 10% por dependente."),
 ("Consiste em cota familiar de 50% do valor da aposentadoria recebida ou daquela a que teria direito, acrescida de cotas de 10% por dependente, até o máximo de 100%.","Correta: art. 23 da EC 103/2019."),
 ("É vitalícia para o cônjuge de qualquer idade.","Errada: a duração varia com a idade do beneficiário (art. 77, § 2º, V, c, da Lei 8.213/1991)."),
 ("Exige carência de 24 contribuições.","Errada: a pensão independe de carência, embora a duração dependa de 18 contribuições.")],1,
 "Com dependente inválido ou com deficiência grave, a pensão é de 100% até o teto.",["LBPS:77"]),
Q(PR,"medio","O salário-maternidade:",[
 ("É devido à segurada empregada por 120 dias.","Correta: art. 71 da Lei 8.213/1991."),
 ("Não é devido em caso de adoção.","Errada: é devido também ao adotante (art. 71-A)."),
 ("Exige carência para a empregada.","Errada: independe de carência para empregada, doméstica e avulsa."),
 ("É pago sempre diretamente pelo INSS para a empregada.","Errada: em regra, a empresa paga e compensa (art. 72, § 1º).")],0,
 "O STF afastou a carência para a contribuinte individual (ADI 2.110).",["LBPS:71","LBPS:72"]),
Q(PR,"medio","O direito de revisão do ato de concessão de benefício previdenciário decai em:",[
 ("10 anos.","Correta: art. 103 da Lei 8.213/1991."),
 ("5 anos.","Errada: 5 anos é a prescrição das prestações vencidas."),
 ("2 anos.","Errada: não corresponde."),
 ("Nunca decai.","Errada: há decadência de 10 anos.")],0,
 "O fundo de direito do benefício não decai, apenas a revisão do ato de concessão (Tema 313 do STF).",["LBPS:103"]),
]
