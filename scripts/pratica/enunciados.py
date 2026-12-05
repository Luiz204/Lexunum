# Enunciados autorais da 2ª fase (prática) e espelhos de correção no estilo FGV — Lex Unum.
# Pontuação em centésimos: peça = 500 (5,00); discursiva = 125 (1,25).
# Cada item: (descrição do que se espera, pontos, [refs no formato LEI:artigo]).
# Os espelhos ficam só no servidor (tabela pratica_espelhos, sem acesso pelo navegador).
# Pendente de revisão jurídica.

def P(id, area, titulo, peca, enunciado, itens):
    return {"id": id, "tipo": "peca", "area": area, "titulo": titulo, "peca": peca,
            "enunciado": " ".join(enunciado.split()), "nota_maxima": 5.0,
            "itens": [{"id": f"i{n+1}", "descricao": d, "pontos": p, "refs": list(r)} for n, (d, p, r) in enumerate(itens)]}

def D(id, area, itens):
    return {"id": id, "tipo": "discursiva", "area": area, "nota_maxima": 1.25,
            "itens": [{"id": f"i{n+1}", "descricao": d, "pontos": p, "refs": list(r)} for n, (d, p, r) in enumerate(itens)]}

FECHO = ("Fechamento: local, data, assinatura do advogado e número de inscrição na OAB", 30, [])

PECAS = [
# ------------------------------------------------ CIVIL
P("civil-negativacao", "Civil", "Negativação por dívida inexistente",
  "Petição inicial de ação declaratória de inexistência de débito cumulada com indenização por danos morais, com pedido de tutela de urgência",
  """Joana Lima, residente em Campinas/SP, descobriu, ao tentar financiar um imóvel, que seu nome foi inscrito em cadastro de
  inadimplentes pela operadora de telefonia Fala Mais S.A., com sede em São Paulo/SP, por uma fatura de R$ 480,00 referente a uma
  linha telefônica que ela nunca contratou. Joana não recebeu nenhuma comunicação antes da inscrição, e o financiamento foi negado.
  Como advogado(a) de Joana, elabore a peça processual cabível para excluir imediatamente a anotação e obter a reparação dos danos,
  considerando que não há causa para a cobrança.""", [
  ("Endereçamento ao Juízo de uma das Varas Cíveis da Comarca de Campinas/SP, foro do domicílio da consumidora (CDC, art. 101, I)", 20, ["CDC:101"]),
  ("Qualificação completa da autora e da ré (CPC, art. 319, II)", 20, ["CPC:319"]),
  ("Relação de consumo e responsabilidade objetiva do fornecedor pelo defeito do serviço (CDC, art. 14), sendo a autora consumidora por equiparação, vítima do evento (CDC, art. 17)", 70, ["CDC:14", "CDC:17"]),
  ("Inexistência da relação jurídica e do débito, cabendo à ré provar a contratação, com pedido de inversão do ônus da prova (CDC, art. 6º, VIII)", 60, ["CDC:6"]),
  ("Dano moral decorrente da inscrição indevida, que dispensa prova do prejuízo, com direito à reparação (CDC, art. 6º, VI; CC, arts. 186 e 927)", 70, ["CDC:6", "CC:186", "CC:927"]),
  ("Tutela de urgência para exclusão imediata da anotação, demonstrando a probabilidade do direito e o perigo de dano (CPC, art. 300)", 70, ["CPC:300"]),
  ("Pedidos: confirmação da tutela; declaração de inexistência do débito; condenação ao pagamento de danos morais em valor indicado; citação; produção de provas", 100, ["CPC:319"]),
  ("Valor da causa correspondente à soma dos pedidos, incluindo o valor pretendido a título de dano moral (CPC, art. 292, V e VI)", 40, ["CPC:292"]),
  ("Opção pela realização ou não da audiência de conciliação (CPC, art. 319, VII)", 20, ["CPC:319"]),
  FECHO]),
P("civil-prescricao", "Civil", "Cobrança de dívida prescrita",
  "Contestação",
  """Em março de 2026, a Distribuidora Alfa Ltda. ajuizou, perante a 3ª Vara Cível da Comarca de Belo Horizonte/MG, ação de cobrança
  contra Marcos Souza, para receber R$ 30.000,00 representados por contrato particular de confissão de dívida assinado em 10/01/2019,
  com vencimento único em 10/02/2019. Marcos foi citado e procurou você dentro do prazo de resposta. Além do tempo decorrido, Marcos
  comprova que pagou R$ 10.000,00 em 2019, valor não abatido pela autora. Elabore a peça cabível.""", [
  ("Endereçamento ao Juízo da 3ª Vara Cível da Comarca de Belo Horizonte/MG", 10, []),
  ("Indicação das partes e do número do processo", 10, []),
  ("Tempestividade: prazo de 15 dias úteis para contestar (CPC, art. 335)", 20, ["CPC:335"]),
  ("Prejudicial de mérito: prescrição quinquenal da pretensão de cobrança de dívida líquida constante de instrumento particular (CC, art. 206, § 5º, I)", 120, ["CC:206"]),
  ("Termo inicial: violado o direito, nasce a pretensão (CC, art. 189), no vencimento em 10/02/2019, consumando-se a prescrição em 10/02/2024", 60, ["CC:189"]),
  ("Pedido de extinção do processo com resolução de mérito pelo reconhecimento da prescrição (CPC, art. 487, II)", 60, ["CPC:487"]),
  ("Eventualidade: impugnação específica e alegação do pagamento parcial de R$ 10.000,00, com prova documental (CPC, arts. 336 e 341)", 70, ["CPC:336", "CPC:341"]),
  ("Pedidos: acolhimento da prescrição; subsidiariamente, abatimento do valor pago; condenação da autora em custas e honorários (CPC, art. 85); provas", 120, ["CPC:85"]),
  FECHO]),
P("civil-apelacao", "Civil", "Sentença que ignorou as provas",
  "Apelação",
  """Pedro Alves ajuizou ação de indenização contra Carla Nunes, alegando que ela, dirigindo acima da velocidade permitida e avançando
  o sinal vermelho, colidiu com o carro dele, causando prejuízo de R$ 18.000,00, comprovado por três orçamentos, boletim de ocorrência e
  depoimento de duas testemunhas presenciais colhido em audiência. O juiz da 2ª Vara Cível da Comarca de Curitiba/PR julgou o pedido
  improcedente, afirmando apenas que "não há prova da culpa", sem examinar os depoimentos. A sentença foi publicada há 5 dias úteis.
  Elabore a peça cabível em favor de Pedro.""", [
  ("Interposição perante o Juízo da 2ª Vara Cível de Curitiba/PR, com razões dirigidas ao Tribunal de Justiça do Paraná (CPC, art. 1.010)", 30, ["CPC:1010"]),
  ("Identificação das partes e tempestividade: 15 dias úteis (CPC, art. 1.003, § 5º)", 30, ["CPC:1003"]),
  ("Cabimento: recurso contra sentença (CPC, art. 1.009)", 20, ["CPC:1009"]),
  ("Comprovação do preparo (CPC, art. 1.007)", 20, ["CPC:1007"]),
  ("Nulidade da sentença por falta de fundamentação, pois não enfrentou as provas e os argumentos (CPC, art. 489, § 1º, IV; CF, art. 93, IX)", 100, ["CPC:489", "CF:93"]),
  ("Causa madura: pedido para que o tribunal julgue desde logo o mérito (CPC, art. 1.013, § 3º, IV)", 60, ["CPC:1013"]),
  ("Mérito: culpa demonstrada pela prova testemunhal e documental, dever de indenizar e extensão do dano (CC, arts. 186, 927 e 944)", 120, ["CC:186", "CC:927", "CC:944"]),
  ("Pedidos: conhecimento e provimento para anular ou reformar a sentença, com procedência do pedido de R$ 18.000,00 corrigidos, e inversão da sucumbência (CPC, art. 85)", 90, ["CPC:85"]),
  FECHO]),
# ------------------------------------------------ PENAL
P("penal-insignificancia", "Penal", "Furto de duas barras de chocolate",
  "Resposta à acusação",
  """João, primário e de bons antecedentes, foi denunciado pelo Ministério Público pelo crime de furto simples (CP, art. 155, caput),
  porque, em 2026, subtraiu de um supermercado duas barras de chocolate avaliadas em R$ 14,00, sem violência ou grave ameaça. Os bens
  foram recuperados no mesmo momento. O juiz da 1ª Vara Criminal da Comarca de Salvador/BA recebeu a denúncia e determinou a citação.
  João foi citado há 4 dias. Como advogado(a), elabore a peça cabível, considerando apenas as informações do enunciado.""", [
  ("Endereçamento ao Juízo da 1ª Vara Criminal da Comarca de Salvador/BA", 20, []),
  ("Qualificação do acusado e indicação da peça com fundamento nos arts. 396 e 396-A do CPP", 40, ["CPP:396", "CPP:396-A"]),
  ("Tempestividade: 10 dias contados da citação (CPP, art. 396)", 30, ["CPP:396"]),
  ("Atipicidade material pelo princípio da insignificância: valor ínfimo, ausência de violência, bens restituídos, sem lesão relevante ao patrimônio protegido pelo art. 155 do CP", 120, ["CP:155"]),
  ("Vetores reconhecidos pelo STF para a insignificância (mínima ofensividade, ausência de periculosidade social, reduzido grau de reprovabilidade e inexpressividade da lesão) e condições pessoais favoráveis", 80, []),
  ("Absolvição sumária porque o fato evidentemente não constitui crime (CPP, art. 397, III)", 110, ["CPP:397"]),
  ("Pedidos: absolvição sumária; subsidiariamente, produção de provas e rol de testemunhas (CPP, art. 396-A)", 70, ["CPP:396-A"]),
  FECHO]),
P("penal-preventiva", "Penal", "Preventiva por crime com pena máxima de 4 anos",
  "Pedido de revogação da prisão preventiva",
  """Lucas, 22 anos, primário, com residência fixa e emprego formal, foi preso em flagrante em Recife/PE por receptação simples
  (CP, art. 180, caput, pena de 1 a 4 anos de reclusão), ao ser encontrado com um celular de origem ilícita. Na audiência de custódia,
  o juiz homologou o flagrante e converteu a prisão em preventiva, afirmando apenas que "o crime é grave e gera sensação de
  insegurança". O inquérito foi distribuído à 2ª Vara Criminal da Comarca de Recife/PE. Elabore a peça cabível, dirigida ao juízo de
  primeiro grau, para obter a liberdade de Lucas.""", [
  ("Endereçamento ao Juízo da 2ª Vara Criminal da Comarca de Recife/PE", 20, []),
  ("Qualificação e fundamento do pedido de revogação da preventiva (CPP, art. 316)", 40, ["CPP:316"]),
  ("Inadmissibilidade da preventiva: crime doloso com pena máxima não superior a 4 anos, acusado primário (CPP, art. 313, I)", 120, ["CPP:313"]),
  ("Ausência dos requisitos do art. 312 do CPP: a gravidade abstrata não justifica a prisão; condições pessoais favoráveis", 80, ["CPP:312"]),
  ("Fundamentação genérica, que não indica fatos concretos (CPP, art. 315, § 2º; CF, art. 93, IX)", 70, ["CPP:315", "CF:93"]),
  ("Excepcionalidade da prisão e suficiência de medidas cautelares diversas (CPP, arts. 282, § 6º, e 319)", 60, ["CPP:282", "CPP:319"]),
  ("Direito à liberdade provisória (CF, art. 5º, LXVI)", 20, ["CF:5"]),
  ("Pedidos: revogação da preventiva com expedição de alvará de soltura; subsidiariamente, substituição por cautelares diversas (CPP, art. 319)", 60, ["CPP:319"]),
  FECHO]),
P("penal-legitima-defesa", "Penal", "Soco para se defender de garrafa quebrada",
  "Memoriais (alegações finais por escrito)",
  """Rafael foi denunciado por lesão corporal grave (CP, art. 129, § 1º, I) porque, numa festa em Porto Alegre/RS, desferiu um soco em
  Bruno, causando-lhe incapacidade para as ocupações habituais por mais de 30 dias. Na instrução, três testemunhas afirmaram que Bruno
  partiu para cima de Rafael com uma garrafa quebrada e que Rafael, desarmado, apenas desferiu um soco para se defender, parando logo em
  seguida. Encerrada a instrução, o juiz da 3ª Vara Criminal da Comarca de Porto Alegre/RS abriu prazo para as partes se manifestarem
  por escrito. Elabore a peça cabível em favor de Rafael.""", [
  ("Endereçamento ao Juízo da 3ª Vara Criminal da Comarca de Porto Alegre/RS", 20, []),
  ("Qualificação e fundamento da peça: memoriais (CPP, art. 403, § 3º)", 40, ["CPP:403"]),
  ("Legítima defesa: agressão injusta e atual com a garrafa, uso moderado do meio necessário e reação cessada (CP, art. 25)", 140, ["CP:25"]),
  ("Exclusão da ilicitude (CP, art. 23, II)", 50, ["CP:23"]),
  ("Pedido de absolvição com fundamento no art. 386, VI, do CPP", 80, ["CPP:386"]),
  ("Subsidiariamente: pena-base no mínimo legal pelas circunstâncias judiciais favoráveis (CP, art. 59) e regime aberto (CP, art. 33, § 2º, c)", 70, ["CP:59", "CP:33"]),
  ("Subsidiariamente: suspensão condicional da pena (CP, art. 77), pois a violência impede a substituição por pena restritiva de direitos (CP, art. 44, I)", 70, ["CP:77", "CP:44"]),
  FECHO]),
# ------------------------------------------------ TRABALHO
P("trabalho-vinculo", "Trabalho", "Recepcionista sem carteira assinada",
  "Reclamação trabalhista",
  """Ana trabalhou de 01/03/2024 a 30/04/2026 como recepcionista na Clínica Bem Viver Ltda., em Fortaleza/CE, de segunda a sexta, das
  8h às 17h, com 1 hora de intervalo, recebendo R$ 2.000,00 por mês, sempre pessoalmente e sob ordens da gerente. A clínica nunca anotou
  a CTPS, dizendo que ela era "autônoma". Em 30/04/2026, Ana foi dispensada sem justa causa e sem receber nenhuma verba. Ela nunca
  gozou férias nem recebeu 13º salário, e não houve depósitos de FGTS. Elabore a peça cabível.""", [
  ("Endereçamento à Vara do Trabalho de Fortaleza/CE, local da prestação dos serviços (CLT, art. 651)", 20, ["CLT:651"]),
  ("Qualificação das partes (CLT, art. 840, § 1º)", 20, ["CLT:840"]),
  ("Reconhecimento do vínculo de emprego: pessoalidade, não eventualidade, onerosidade e subordinação (CLT, arts. 2º e 3º)", 100, ["CLT:2", "CLT:3"]),
  ("Anotação da CTPS com as datas de admissão e saída e o salário (CLT, art. 29)", 40, ["CLT:29"]),
  ("Verbas da dispensa sem justa causa: aviso prévio proporcional (CF, art. 7º, XXI), saldo de salário, 13º salário integral e proporcional (Lei 4.090/1962, art. 1º), férias vencidas e proporcionais com 1/3 (CF, art. 7º, XVII)", 100, ["CF:7", "L4090:1"]),
  ("FGTS de todo o período com a indenização de 40% (Lei 8.036/1990, art. 18, § 1º) e entrega das guias do seguro-desemprego", 50, ["FGTS:18"]),
  ("Multa pelo atraso no pagamento das verbas rescisórias (CLT, art. 477, § 8º)", 40, ["CLT:477"]),
  ("Pedidos certos, determinados e com indicação de valor (CLT, art. 840, § 1º), observado o rito sumaríssimo, se cabível (CLT, art. 852-B, I)", 80, ["CLT:840", "CLT:852-B"]),
  ("Valor da causa, produção de provas e honorários de sucumbência (CLT, art. 791-A)", 30, ["CLT:791-A"]),
  ("Fechamento: local, data, assinatura do advogado e número de inscrição na OAB", 20, [])]),
P("trabalho-contestacao", "Trabalho", "Justa causa por faltas e horas extras",
  "Contestação",
  """Em 10/03/2026, Roberto ajuizou reclamação trabalhista na 5ª Vara do Trabalho de Goiânia/GO contra a Transportes Rápido Ltda.,
  pedindo horas extras de todo o contrato (01/02/2015 a 20/02/2026) e as verbas da dispensa sem justa causa. A empresa comprova que
  Roberto foi dispensado por justa causa porque, nos últimos meses, faltou injustificadamente diversas vezes, depois de receber
  advertências e uma suspensão. A empresa também tem os cartões de ponto, que registram a jornada sem horas extras. Elabore a peça de
  defesa da empresa.""", [
  ("Endereçamento ao Juízo da 5ª Vara do Trabalho de Goiânia/GO", 20, []),
  ("Qualificação e indicação da contestação (CLT, art. 847)", 30, ["CLT:847"]),
  ("Prejudicial: prescrição quinquenal das parcelas anteriores a 10/03/2021 (CF, art. 7º, XXIX; CLT, art. 11)", 110, ["CF:7", "CLT:11"]),
  ("Justa causa por desídia, com gradação das penalidades (advertências e suspensão) e imediatidade (CLT, art. 482, e)", 120, ["CLT:482"]),
  ("Improcedência das verbas próprias da dispensa sem justa causa", 40, []),
  ("Horas extras: validade dos cartões de ponto (CLT, art. 74, § 2º) e ônus do reclamante quanto ao fato constitutivo (CLT, art. 818, I)", 100, ["CLT:74", "CLT:818"]),
  ("Pedidos: pronúncia da prescrição com extinção das parcelas (CPC, art. 487, II); improcedência; compensação ou dedução eventual (CLT, art. 767)", 60, ["CPC:487", "CLT:767"]),
  ("Fechamento: local, data, assinatura do advogado e número de inscrição na OAB", 20, [])]),
P("trabalho-recurso", "Trabalho", "Gerente-geral condenada a horas extras",
  "Recurso ordinário",
  """A 2ª Vara do Trabalho de Manaus/AM condenou o Banco Norte S.A. a pagar horas extras a Marta, gerente-geral de agência, que
  coordenava 20 empregados, tinha poderes para admitir e advertir e recebia gratificação de função de 50% do salário efetivo.
  A sentença entendeu que Marta "cumpria horário" e foi publicada há 3 dias úteis. O banco quer recorrer. Elabore a peça cabível.""", [
  ("Interposição perante o Juízo da 2ª Vara do Trabalho de Manaus/AM, com razões dirigidas ao Tribunal Regional do Trabalho da 11ª Região", 40, []),
  ("Tempestividade: prazo de 8 dias (CLT, art. 895, I)", 40, ["CLT:895"]),
  ("Preparo: depósito recursal e custas (CLT, arts. 899, § 1º, e 789, § 1º)", 60, ["CLT:899", "CLT:789"]),
  ("Cargo de gestão: poderes de mando e gratificação superior a 40% do salário, que excluem o controle de jornada (CLT, art. 62, II e parágrafo único)", 150, ["CLT:62"]),
  ("Gerente-geral de agência bancária: presunção de encargo de gestão (Súmula 287 do TST)", 80, []),
  ("Pedidos: conhecimento e provimento do recurso para excluir da condenação as horas extras e reflexos", 100, []),
  FECHO]),
# ------------------------------------------------ TRIBUTÁRIO
P("tributario-noventena", "Tributário", "Aumento de ICMS cobrado no mês seguinte",
  "Mandado de segurança preventivo",
  """Lei do Estado X, publicada em 15/12/2025, aumentou de 17% para 20% a alíquota do ICMS sobre determinadas mercadorias, com
  vigência e cobrança a partir de 01/01/2026. A Comercial Beta Ltda., que vende essas mercadorias, foi informada pelo Delegado Regional
  Tributário da capital de que deverá recolher o imposto pela nova alíquota já em janeiro. A empresa quer uma medida judicial rápida,
  sem produção de provas, para recolher pela alíquota antiga enquanto a nova não puder ser cobrada. Elabore a peça cabível.""", [
  ("Endereçamento a uma das Varas da Fazenda Pública da Comarca da capital do Estado X", 20, []),
  ("Qualificação da impetrante, indicação da autoridade coatora e da pessoa jurídica a que ela se vincula (Lei 12.016/2009, art. 6º)", 40, ["LMS:6"]),
  ("Cabimento do mandado de segurança preventivo diante do justo receio de lesão a direito líquido e certo (Lei 12.016/2009, art. 1º)", 60, ["LMS:1"]),
  ("Violação da anterioridade nonagesimal: cobrança antes de 90 dias da publicação da lei (CF, art. 150, III, c)", 130, ["CF:150"]),
  ("A observância da anterioridade anual (CF, art. 150, III, b) não afasta a nonagesimal: as garantias são cumulativas", 50, ["CF:150"]),
  ("Liminar: fundamento relevante e risco de ineficácia da medida (Lei 12.016/2009, art. 7º, III), com suspensão da exigibilidade do crédito (CTN, art. 151, IV)", 90, ["LMS:7", "CTN:151"]),
  ("Pedidos: liminar; concessão da segurança para recolher pela alíquota de 17% até o decurso dos 90 dias; notificação da autoridade e ciência ao órgão de representação judicial (Lei 12.016/2009, art. 7º, I e II)", 80, ["LMS:7"]),
  ("Valor da causa e fechamento: local, data, assinatura do advogado e OAB", 30, [])]),
P("tributario-embargos", "Tributário", "Execução fiscal de crédito prescrito",
  "Embargos à execução fiscal",
  """A União ajuizou, em 2026, execução fiscal contra Pedro Rocha para cobrar Imposto de Renda definitivamente constituído em
  05/05/2019, sem que tenha havido qualquer causa de suspensão ou interrupção da prescrição antes do ajuizamento. Pedro foi citado e teve
  um imóvel penhorado, sendo intimado da penhora há 20 dias. Elabore a peça cabível em defesa de Pedro, que pretende discutir a matéria
  com ampla produção de provas.""", [
  ("Endereçamento ao Juízo Federal da Vara de Execuções Fiscais, por dependência à execução (CF, art. 109, I)", 30, ["CF:109"]),
  ("Qualificação e tempestividade: 30 dias contados da intimação da penhora (Lei 6.830/1980, art. 16, III)", 60, ["LEF:16"]),
  ("Garantia do juízo pela penhora (Lei 6.830/1980, art. 16, § 1º)", 40, ["LEF:16"]),
  ("Prescrição: 5 anos contados da constituição definitiva do crédito (CTN, art. 174), consumada em 05/05/2024", 140, ["CTN:174"]),
  ("A prescrição extingue o crédito tributário (CTN, art. 156, V)", 70, ["CTN:156"]),
  ("Pedidos: procedência dos embargos para reconhecer a prescrição e extinguir o crédito e a execução, com levantamento da penhora e condenação em honorários", 100, []),
  ("Provas, valor da causa e fechamento: local, data, assinatura do advogado e OAB", 60, [])]),
P("tributario-repeticao", "Tributário", "IPTU pago duas vezes",
  "Ação de repetição de indébito",
  """Em 2024, Luíza pagou duas vezes o IPTU do seu apartamento no Município de Natal/RN, por erro no débito automático do banco.
  O Município negou o pedido administrativo de devolução, alegando que "o pagamento foi espontâneo". Elabore a peça judicial cabível
  para reaver o valor pago a mais.""", [
  ("Endereçamento a uma das Varas da Fazenda Pública da Comarca de Natal/RN", 30, []),
  ("Qualificação da autora e do Município de Natal", 30, []),
  ("Direito à restituição do tributo pago indevidamente, independentemente de prévio protesto e ainda que o pagamento seja espontâneo (CTN, art. 165, I)", 140, ["CTN:165"]),
  ("Prazo de 5 anos contados da extinção do crédito (CTN, art. 168, I), observado no caso", 60, ["CTN:168"]),
  ("Correção monetária desde o pagamento indevido (Súmula 162 do STJ) e juros a partir do trânsito em julgado (CTN, art. 167, parágrafo único; Súmula 188 do STJ)", 90, ["CTN:167"]),
  ("Pedidos: condenação à restituição do valor, com correção e juros; citação; honorários (CPC, art. 85, § 3º)", 100, ["CPC:85"]),
  ("Provas, valor da causa (CPC, art. 292) e fechamento: local, data, assinatura do advogado e OAB", 50, ["CPC:292"])]),
# ------------------------------------------------ ADMINISTRATIVO
P("adm-viatura", "Administrativo", "Viatura avança o sinal e atinge motociclista",
  "Petição inicial de ação indenizatória contra o Estado",
  """Uma viatura da Polícia Militar do Estado Y, em deslocamento sem urgência e sem sirene, avançou o sinal vermelho em Belém/PA e
  atingiu a motocicleta de Carlos, que fraturou a perna, ficou 60 dias sem trabalhar como entregador autônomo e gastou R$ 6.000,00 no
  conserto da moto. Elabore a peça cabível para obter a reparação de todos os danos.""", [
  ("Endereçamento a uma das Varas da Fazenda Pública da Comarca de Belém/PA", 30, []),
  ("Qualificação do autor e indicação do Estado Y como réu (legitimidade da pessoa jurídica de direito público, e não do policial)", 50, []),
  ("Responsabilidade civil objetiva do Estado pelos danos causados por seus agentes (CF, art. 37, § 6º; CC, art. 43)", 130, ["CF:37", "CC:43"]),
  ("Nexo causal e ausência de excludente: a viatura, sem urgência, avançou o sinal vermelho", 50, []),
  ("Danos materiais: danos emergentes (conserto) e lucros cessantes dos 60 dias sem trabalhar (CC, art. 402)", 80, ["CC:402"]),
  ("Danos morais pela lesão à integridade física (CF, art. 5º, V e X)", 60, ["CF:5"]),
  ("Pedidos: condenação nos danos materiais e morais, com valores, correção e juros; citação; provas; honorários", 70, []),
  ("Valor da causa (CPC, art. 292, V e VI) e fechamento: local, data, assinatura do advogado e OAB", 30, ["CPC:292"])]),
P("adm-psicotecnico", "Administrativo", "Eliminação em psicotécnico sem lei",
  "Mandado de segurança",
  """Fernanda foi aprovada nas provas objetiva e discursiva do concurso para Analista de um Município, mas foi eliminada em exame
  psicotécnico previsto apenas no edital, sem previsão em lei, realizado com critérios sigilosos e sem possibilidade de recurso.
  A eliminação foi publicada há 30 dias, por ato do Secretário Municipal de Administração. Fernanda tem toda a documentação e quer uma
  medida rápida para continuar no concurso. Elabore a peça cabível.""", [
  ("Endereçamento ao Juízo da Vara da Fazenda Pública da comarca, competente para ato de Secretário Municipal", 30, []),
  ("Qualificação da impetrante, autoridade coatora e pessoa jurídica a que se vincula (Lei 12.016/2009, art. 6º)", 40, ["LMS:6"]),
  ("Cabimento e tempestividade: direito líquido e certo com prova pré-constituída, dentro de 120 dias (Lei 12.016/2009, arts. 1º e 23)", 70, ["LMS:1", "LMS:23"]),
  ("Exame psicotécnico só pode ser exigido se previsto em lei (Súmula Vinculante 44; CF, art. 37, I)", 120, ["CF:37"]),
  ("Ilegalidade da avaliação com critérios sigilosos e sem recurso: ofensa à publicidade, à impessoalidade e ao contraditório (CF, arts. 37, caput, e 5º, LV)", 80, ["CF:37", "CF:5"]),
  ("Liminar para prosseguir no concurso (Lei 12.016/2009, art. 7º, III)", 70, ["LMS:7"]),
  ("Pedidos: liminar; concessão da segurança para anular a eliminação e garantir a participação nas demais fases; notificação e ciência (Lei 12.016/2009, art. 7º, I e II)", 60, ["LMS:7"]),
  FECHO]),
P("adm-pad", "Administrativo", "Demissão sem defesa no processo disciplinar",
  "Petição inicial de ação anulatória com pedido de reintegração",
  """José, servidor público federal estável, foi demitido por ato de Ministro de Estado, ao fim de processo administrativo
  disciplinar no qual não foi intimado para acompanhar a oitiva das testemunhas nem para apresentar defesa escrita depois da
  indiciação. A demissão foi publicada há 8 meses. José quer voltar ao cargo e receber o que deixou de ganhar, com ampla produção de
  provas. Elabore a peça cabível.""", [
  ("Endereçamento ao Juízo Federal da Seção Judiciária, em ação contra a União (CF, art. 109, I)", 50, ["CF:109"]),
  ("Qualificação do autor e da União", 30, []),
  ("Cabimento da via ordinária: prazo do mandado de segurança superado e necessidade de produção de provas", 40, []),
  ("Violação do contraditório e da ampla defesa (CF, art. 5º, LV)", 80, ["CF:5"]),
  ("Direito de acompanhar o processo e inquirir testemunhas (Lei 8.112/1990, art. 156) e de apresentar defesa escrita após a indiciação (Lei 8.112/1990, art. 161)", 110, ["L8112:156", "L8112:161"]),
  ("Nulidade do processo e da demissão, com reintegração e ressarcimento de todas as vantagens (CF, art. 41, § 2º; Lei 8.112/1990, art. 28)", 110, ["CF:41", "L8112:28"]),
  ("Pedidos: anulação da demissão, reintegração e pagamento das remunerações do período com correção e juros; citação; provas; honorários", 50, []),
  FECHO]),
# ------------------------------------------------ CONSTITUCIONAL
P("const-habeas-data", "Constitucional", "Cadastro público com dívida já paga",
  "Habeas data",
  """Sérgio teve um financiamento negado em banco público e soube que constava, num cadastro mantido por órgão federal de controle de
  crédito rural, a informação de que ele seria devedor. Ele pediu por escrito ao órgão acesso às informações a seu respeito; depois de
  15 dias, o pedido foi indeferido sem justificativa. Sérgio quer conhecer os dados e corrigi-los, pois pagou a dívida. Elabore a peça
  cabível.""", [
  ("Endereçamento ao Juízo Federal da Seção Judiciária competente (CF, art. 109, VIII)", 50, ["CF:109"]),
  ("Qualificação do impetrante e indicação da autoridade e do órgão responsável pelo cadastro", 40, []),
  ("Cabimento: conhecer e retificar informações relativas à pessoa do impetrante em banco de dados de entidade governamental (CF, art. 5º, LXXII, a e b; Lei 9.507/1997, art. 7º, I e II)", 140, ["CF:5", "L9507:7"]),
  ("Prova da recusa ao acesso, que demonstra o interesse de agir (Lei 9.507/1997, art. 8º, parágrafo único, I)", 90, ["L9507:8"]),
  ("Gratuidade da ação de habeas data (CF, art. 5º, LXXVII)", 40, ["CF:5"]),
  ("Pedidos: notificação da autoridade; procedência para assegurar o acesso às informações e a retificação dos dados, com a anotação do pagamento", 100, []),
  ("Fechamento: local, data, assinatura do advogado e número de inscrição na OAB", 40, [])]),
P("const-acao-popular", "Constitucional", "Prefeito contrata empresa do irmão",
  "Ação popular",
  """O Prefeito do Município Z contratou, sem licitação e sem qualquer hipótese legal de dispensa, a empresa de seu irmão para prestar
  serviços de limpeza urbana por R$ 2 milhões, valor 40% acima do preço de mercado. Mário, eleitor no Município, quer anular o contrato
  e obter o ressarcimento aos cofres públicos, sem pagar custas. Elabore a peça cabível.""", [
  ("Endereçamento ao juízo competente da Comarca do Município Z, conforme a origem do ato (Lei 4.717/1965, art. 5º)", 30, ["L4717:5"]),
  ("Legitimidade ativa do cidadão, comprovada pelo título de eleitor (CF, art. 5º, LXXIII; Lei 4.717/1965, art. 1º, § 3º)", 60, ["CF:5", "L4717:1"]),
  ("Polo passivo: Município, Prefeito e empresa beneficiária (Lei 4.717/1965, art. 6º)", 60, ["L4717:6"]),
  ("Ilegalidade e lesividade: contratação sem licitação (CF, art. 37, XXI) e com sobrepreço", 80, ["CF:37"]),
  ("Ofensa à moralidade e à impessoalidade (CF, art. 37, caput), com desvio de finalidade (Lei 4.717/1965, art. 2º, e)", 80, ["CF:37", "L4717:2"]),
  ("Liminar para suspender o contrato (Lei 4.717/1965, art. 5º, § 4º)", 60, ["L4717:5"]),
  ("Pedidos: anulação do contrato e condenação dos responsáveis ao ressarcimento (Lei 4.717/1965, art. 11); citação; intimação do Ministério Público; isenção de custas (CF, art. 5º, LXXIII)", 100, ["L4717:11"]),
  FECHO]),
P("const-adi", "Constitucional", "Lei federal que cria censura prévia",
  "Ação direta de inconstitucionalidade com pedido de medida cautelar",
  """Lei federal recém-publicada determina que reportagens sobre agentes políticos só poderão ser divulgadas depois de aprovadas por um
  conselho do Ministério das Comunicações, sob pena de multa e suspensão do veículo. O Partido Político Beta, que tem dois deputados
  federais, quer questionar a lei diretamente no STF, com urgência, para suspendê-la com efeitos gerais. Elabore a peça cabível.""", [
  ("Endereçamento ao Ministro Presidente do Supremo Tribunal Federal (CF, art. 102, I, a)", 40, ["CF:102"]),
  ("Legitimidade ativa: partido político com representação no Congresso Nacional (CF, art. 103, VIII), representado pelo órgão de direção nacional", 70, ["CF:103"]),
  ("Indicação do dispositivo impugnado e dos fundamentos jurídicos do pedido (Lei 9.868/1999, art. 3º)", 50, ["L9868:3"]),
  ("Violação da liberdade de expressão e de imprensa e da vedação à censura (CF, arts. 5º, IX, e 220, §§ 1º e 2º)", 140, ["CF:5", "CF:220"]),
  ("Medida cautelar: plausibilidade jurídica e perigo da demora (Lei 9.868/1999, art. 10)", 80, ["L9868:10"]),
  ("Pedidos: cautelar para suspender a lei; informações das autoridades; manifestação do Advogado-Geral da União e do Procurador-Geral da República (CF, art. 103, §§ 1º e 3º); procedência para declarar a inconstitucionalidade", 90, ["CF:103"]),
  FECHO]),
# ------------------------------------------------ EMPRESARIAL
P("emp-cheque", "Empresarial", "Cheque devolvido por falta de fundos",
  "Petição inicial de execução de título extrajudicial",
  """Paulo recebeu de Laura um cheque de R$ 8.000,00, emitido em São Luís/MA em 10/09/2026, como pagamento por um carro. Apresentado
  ao banco em 15/09/2026, o cheque foi devolvido por insuficiência de fundos. Laura não pagou, apesar de notificada. Paulo quer receber
  rapidamente, sem precisar discutir a origem da dívida. Elabore a peça cabível.""", [
  ("Endereçamento a uma das Varas Cíveis da Comarca de São Luís/MA", 30, []),
  ("Qualificação do exequente e da executada", 30, []),
  ("Título executivo extrajudicial: cheque (CPC, art. 784, I), com obrigação certa, líquida e exigível (CPC, art. 783)", 120, ["CPC:784", "CPC:783"]),
  ("Execução contra a emitente, com cheque apresentado no prazo legal (Lei 7.357/1985, arts. 33 e 47, I)", 80, ["L7357:33", "L7357:47"]),
  ("Prazo para a execução: 6 meses após o prazo de apresentação (Lei 7.357/1985, art. 59), respeitado", 50, ["L7357:59"]),
  ("Instrução com o título e o demonstrativo do débito atualizado (CPC, art. 798, I)", 60, ["CPC:798"]),
  ("Pedidos: citação para pagar em 3 dias, sob pena de penhora (CPC, art. 829), e fixação de honorários (CPC, art. 827)", 100, ["CPC:829", "CPC:827"]),
  FECHO]),
P("emp-falencia", "Empresarial", "Duplicatas protestadas e não pagas",
  "Pedido de falência",
  """A Indústria Gama Ltda., com principal estabelecimento em Joinville/SC, deve à fornecedora Metais Delta S.A. duplicatas vencidas
  e aceitas no valor total de R$ 150.000,00, todas protestadas para fim falimentar. A devedora não pagou nem apresentou justificativa.
  A Metais Delta quer adotar a medida prevista na lei de falências. Elabore a peça cabível.""", [
  ("Endereçamento ao juízo competente da Comarca de Joinville/SC, local do principal estabelecimento do devedor (Lei 11.101/2005, art. 3º)", 50, ["LREF:3"]),
  ("Qualificação e legitimidade do credor empresário, com certidão de regularidade no Registro Público de Empresas (Lei 11.101/2005, art. 97, IV e § 1º)", 60, ["LREF:97"]),
  ("Impontualidade: obrigação líquida materializada em títulos executivos protestados, superior a 40 salários mínimos (Lei 11.101/2005, art. 94, I)", 140, ["LREF:94"]),
  ("Instrução com os títulos e os instrumentos de protesto para fim falimentar (Lei 11.101/2005, art. 94, § 3º)", 60, ["LREF:94"]),
  ("Pedidos: citação para contestar em 10 dias, com a faculdade do depósito elisivo (Lei 11.101/2005, art. 98 e parágrafo único), e decretação da falência", 130, ["LREF:98"]),
  ("Valor da causa, provas e fechamento: local, data, assinatura do advogado e OAB", 60, [])]),
P("emp-dissolucao", "Empresarial", "Sócia que quer sair da limitada",
  "Petição inicial de ação de dissolução parcial de sociedade",
  """Rita é sócia, com 30% das quotas, da Sabor Caseiro Ltda., com sede em Cuiabá/MT, constituída por prazo indeterminado. O contrato
  social não trata da retirada de sócio e manda aplicar supletivamente as normas da sociedade simples. Desentendida com os demais sócios,
  ela os notificou de sua retirada há 90 dias, mas eles se recusam a alterar o contrato e a pagar seus haveres. Elabore a peça
  cabível.""", [
  ("Endereçamento a uma das Varas Cíveis da Comarca de Cuiabá/MT", 30, []),
  ("Qualificação e legitimidade ativa do sócio que exerceu o direito de retirada (CPC, art. 600, IV)", 60, ["CPC:600"]),
  ("Citação dos sócios e da sociedade (CPC, art. 601)", 40, ["CPC:601"]),
  ("Direito de retirada da sociedade por prazo indeterminado, mediante notificação com 60 dias de antecedência (CC, art. 1.029), aplicável por regência supletiva (CC, art. 1.053)", 120, ["CC:1029", "CC:1053"]),
  ("Data da resolução da sociedade: 60º dia após o recebimento da notificação (CPC, art. 605, II)", 60, ["CPC:605"]),
  ("Apuração dos haveres pelo valor patrimonial apurado em balanço de determinação (CPC, art. 606; CC, art. 1.031)", 80, ["CPC:606", "CC:1031"]),
  ("Pedidos: dissolução parcial, apuração e pagamento dos haveres, alteração do contrato social; honorários (CPC, art. 599)", 80, ["CPC:599"]),
  FECHO]),
]

# Espelhos das discursivas já existentes no index.html (QUESTOES_DISCURSIVAS, na mesma ordem).
DISCURSIVAS = [
D("disc-0", "Direito Civil", [
  ("Responsabilidade subjetiva: ato ilícito, dano, nexo causal e culpa ou dolo (CC, arts. 186 e 927, caput)", 45, ["CC:186", "CC:927"]),
  ("Responsabilidade objetiva: dispensa a culpa, fundada no risco da atividade ou em previsão legal (CC, art. 927, parágrafo único)", 45, ["CC:927"]),
  ("Exemplo de hipótese legal de responsabilidade objetiva, como a do fornecedor (CDC, arts. 12 e 14)", 35, ["CDC:12", "CDC:14"])]),
D("disc-1", "Direito Penal", [
  ("Requisitos da legítima defesa: agressão injusta, atual ou iminente, a direito próprio ou alheio, repelida com uso moderado dos meios necessários (CP, art. 25)", 50, ["CP:25"]),
  ("Estado de necessidade: perigo atual, não provocado pela vontade do agente, sem dever legal de enfrentá-lo (CP, art. 24)", 45, ["CP:24"]),
  ("Diferença: na legítima defesa há reação a agressão humana injusta; no estado de necessidade, o perigo pode vir de qualquer fonte", 30, [])]),
D("disc-2", "Direito Constitucional", [
  ("Controle difuso: qualquer juiz ou tribunal, incidentalmente, no caso concreto, com efeitos em regra entre as partes", 40, []),
  ("Controle concentrado: no STF por ADI, ADC e ADPF, com efeitos gerais e vinculantes (CF, art. 102, I, a, e § 1º)", 45, ["CF:102"]),
  ("Papel do Senado na suspensão da execução de lei declarada inconstitucional pelo STF em controle difuso (CF, art. 52, X)", 40, ["CF:52"])]),
D("disc-3", "Direito Processual Civil", [
  ("Probabilidade do direito e perigo de dano ou risco ao resultado útil do processo (CPC, art. 300)", 60, ["CPC:300"]),
  ("Natureza cautelar ou antecipada da tutela de urgência (CPC, art. 294, parágrafo único)", 35, ["CPC:294"]),
  ("Possibilidade de concessão liminar ou após justificação prévia (CPC, art. 300, § 2º)", 30, ["CPC:300"])]),
D("disc-4", "Direito do Trabalho", [
  ("Pessoalidade e não eventualidade na prestação dos serviços (CLT, art. 3º)", 40, ["CLT:3"]),
  ("Onerosidade e subordinação jurídica ao poder diretivo do empregador (CLT, arts. 2º e 3º)", 40, ["CLT:2", "CLT:3"]),
  ("A falta de qualquer desses elementos descaracteriza a relação de emprego", 45, [])]),
D("disc-5", "Direito Tributário", [
  ("Imunidade: limitação constitucional ao poder de tributar, que afasta a própria competência (CF, art. 150, VI)", 60, ["CF:150"]),
  ("Isenção: dispensa legal do pagamento do tributo, decorrente de lei do ente competente (CTN, art. 176)", 40, ["CTN:176"]),
  ("Distinção: a imunidade está no plano constitucional da competência; a isenção, no plano legal do exercício da competência", 25, [])]),
D("disc-6", "Ética Profissional", [
  ("O sigilo é dever e prerrogativa do advogado, inclusive o direito de recusar-se a depor sobre fato coberto pelo sigilo (Lei 8.906/1994, art. 7º, XIX)", 45, ["EOAB:7"]),
  ("Abrange os fatos conhecidos em razão do exercício profissional, ainda que não sejam objeto do mandato", 40, []),
  ("Violar o sigilo sem justa causa é infração disciplinar (Lei 8.906/1994, art. 34, VII), admitindo-se exceções restritas, como grave ameaça à vida ou à honra ou a defesa própria", 40, ["EOAB:34"])]),
D("disc-7", "Direito Empresarial", [
  ("Finalidade: superar a crise do devedor, preservando a fonte produtora, o emprego e os interesses dos credores (Lei 11.101/2005, art. 47)", 60, ["LREF:47"]),
  ("Plano de recuperação submetido aos credores, que podem aprová-lo em assembleia geral (Lei 11.101/2005, arts. 45 e 56)", 35, ["LREF:45", "LREF:56"]),
  ("Distinção em relação à falência, que promove o afastamento do devedor e a liquidação dos ativos (Lei 11.101/2005, art. 75)", 30, ["LREF:75"])]),
]
