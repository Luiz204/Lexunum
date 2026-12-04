from base import Q
PP = "Direito Processual Penal"
T = "Direito do Trabalho"
PT = "Direito Processual do Trabalho"
P = "Direito Penal"
PC = "Direito Processual Civil"
QUESTOES = [
# ------------------------------------------------ complementos
Q(PC,"medio","A tutela provisória de urgência será concedida quando houver:",[
 ("Elementos que evidenciem a probabilidade do direito e o perigo de dano ou o risco ao resultado útil do processo.","Correta: art. 300 do CPC."),
 ("Apenas abuso do direito de defesa.","Errada: essa é hipótese de tutela da evidência (art. 311, I)."),
 ("Prova inequívoca e verossimilhança, apenas.","Errada: essa era a fórmula do CPC/1973."),
 ("Pedido expresso do Ministério Público.","Errada: não é requisito.")],0,
 "Urgência: probabilidade + perigo. Evidência: dispensa o perigo (art. 311).",["CPC:300","CPC:311"]),
Q(P,"medio","A legítima defesa se caracteriza quando o agente:",[
 ("Usando moderadamente dos meios necessários, repele injusta agressão, atual ou iminente, a direito seu ou de outrem.","Correta: art. 25 do CP."),
 ("Reage a agressão já finda, por vingança.","Errada: a agressão deve ser atual ou iminente."),
 ("Pratica o fato para salvar de perigo atual que não provocou.","Errada: é estado de necessidade (art. 24)."),
 ("Cumpre ordem não manifestamente ilegal de superior.","Errada: é obediência hierárquica (art. 22).")],0,
 "O excesso doloso ou culposo é punível (art. 23, parágrafo único).",["CP:23","CP:25"]),
Q(P,"facil","Diz-se o crime tentado quando:",[
 ("Iniciada a execução, não se consuma por circunstâncias alheias à vontade do agente.","Correta: art. 14, II, do CP."),
 ("O agente desiste voluntariamente de prosseguir.","Errada: é desistência voluntária (art. 15)."),
 ("Há apenas cogitação.","Errada: a cogitação é impunível."),
 ("O meio empregado é absolutamente ineficaz.","Errada: é crime impossível (art. 17).")],0,
 "Salvo disposição em contrário, a tentativa é punida com a pena do consumado diminuída de 1/3 a 2/3.",["CP:14","CP:17"]),
Q(P,"medio","O homicídio é qualificado quando cometido:",[
 ("Mediante paga ou promessa de recompensa, ou por outro motivo torpe.","Correta: art. 121, § 2º, I, do CP."),
 ("Sob o domínio de violenta emoção, logo em seguida a injusta provocação da vítima.","Errada: é causa de diminuição (art. 121, § 1º)."),
 ("Por relevante valor moral.","Errada: é privilégio (art. 121, § 1º)."),
 ("Por imprudência.","Errada: caracteriza homicídio culposo (art. 121, § 3º).")],0,
 "O feminicídio passou a ser crime autônomo (art. 121-A), com a Lei 14.994/2024.",["CP:121"]),
Q(P,"medio","Sobre o roubo, é correto:",[
 ("A violência ou grave ameaça empregada logo depois de subtraída a coisa, para assegurar a impunidade ou a detenção, caracteriza o roubo impróprio.","Correta: art. 157, § 1º, do CP."),
 ("Não admite tentativa.","Errada: admite tentativa."),
 ("O emprego de arma de fogo é mera agravante genérica.","Errada: é causa de aumento de 2/3 (art. 157, § 2º-A, I)."),
 ("O latrocínio é julgado pelo Tribunal do Júri.","Errada: é crime contra o patrimônio, julgado pelo juiz singular (Súmula 603 do STF).")],0,
 "Roubo próprio: violência antes ou durante a subtração; impróprio: logo depois.",["CP:157"]),

# ------------------------------------------------ PROCESSO PENAL
Q(PP,"facil","Sobre o inquérito policial, é correto:",[
 ("A autoridade policial poderá mandar arquivar autos de inquérito.","Errada: é vedado (art. 17 do CPP)."),
 ("É procedimento administrativo, inquisitivo e dispensável para a propositura da ação penal.","Correta: características doutrinárias do IP (art. 12 e 39, § 5º, do CPP)."),
 ("É obrigatório o contraditório amplo.","Errada: o IP é inquisitivo."),
 ("Seu prazo para indiciado solto é de 10 dias.","Errada: 10 dias é o prazo para indiciado preso; solto, 30 dias (art. 10).")],1,
 "IP: escrito, sigiloso, inquisitivo, dispensável e indisponível para a autoridade policial.",["CPP:10","CPP:12","CPP:17"]),
Q(PP,"medio","O prazo para conclusão do inquérito policial, no CPP, é de:",[
 ("10 dias se o indiciado estiver preso e 30 dias se estiver solto.","Correta: art. 10 do CPP."),
 ("30 dias em qualquer caso.","Errada: o prazo é menor para o preso."),
 ("15 dias se preso e 90 se solto.","Errada: são os prazos da Lei de Drogas em parte (30/90)."),
 ("5 dias se preso.","Errada: não corresponde ao CPP.")],0,
 "Leis especiais têm prazos próprios (ex.: Lei de Drogas: 30 dias preso / 90 dias solto).",["CPP:10","LD:51"]),
Q(PP,"medio","O acordo de não persecução penal (ANPP) pode ser proposto quando:",[
 ("O investigado confessar formal e circunstancialmente a prática de infração sem violência ou grave ameaça, com pena mínima inferior a 4 anos.","Correta: art. 28-A do CPP."),
 ("O crime for praticado com violência doméstica.","Errada: vedado (art. 28-A, § 2º, IV)."),
 ("A pena mínima for superior a 4 anos.","Errada: exige pena mínima inferior a 4 anos."),
 ("O investigado negar a autoria.","Errada: exige confissão formal e circunstanciada.")],0,
 "O ANPP é homologado pelo juiz em audiência e, cumprido, extingue a punibilidade.",["CPP:28-A"]),
Q(PP,"medio","Na ação penal pública condicionada à representação:",[
 ("A representação é irretratável em qualquer momento.","Errada: é retratável até o oferecimento da denúncia (art. 25 do CPP)."),
 ("A representação será irretratável depois de oferecida a denúncia.","Correta: art. 25 do CPP."),
 ("O prazo decadencial é de 1 ano.","Errada: é de 6 meses, contados do conhecimento da autoria (art. 38)."),
 ("Exige procurador com poderes especiais e advogado inscrito.","Errada: pode ser feita pessoalmente ou por procurador com poderes especiais (art. 39).")],1,
 "Na Lei Maria da Penha, a renúncia à representação só perante o juiz, em audiência, antes do recebimento da denúncia (art. 16).",["CPP:25","CPP:38","CPP:39"]),
Q(PP,"medio","Na ação penal privada, o perdão do ofendido:",[
 ("Produz efeitos ainda que recusado pelo querelado.","Errada: o perdão é ato bilateral e depende de aceitação (art. 51 do CPP e art. 106 do CP)."),
 ("Concedido a qualquer dos querelados, a todos aproveitará, mas não produzirá efeito em relação ao que o recusar.","Correta: art. 51 do CPP."),
 ("Só pode ser concedido antes do oferecimento da queixa.","Errada: antes da queixa fala-se em renúncia."),
 ("Também se aplica à ação penal pública.","Errada: é instituto da ação privada.")],1,
 "Renúncia: antes da queixa, unilateral. Perdão: depois da queixa, bilateral.",["CPP:49","CPP:51"]),
Q(PP,"medio","A competência será, de regra, determinada:",[
 ("Pelo lugar em que se consumar a infração, ou, no caso de tentativa, pelo lugar em que for praticado o último ato de execução.","Correta: art. 70 do CPP."),
 ("Pelo domicílio da vítima.","Errada: não é a regra geral."),
 ("Pelo local da prisão do réu.","Errada: não é critério do art. 69."),
 ("Pela escolha do Ministério Público.","Errada: a competência é legal.")],0,
 "Teoria do resultado no CPP; domicílio do réu é critério subsidiário (art. 72).",["CPP:69","CPP:70","CPP:72"]),
Q(PP,"dificil","Sobre a prisão preventiva, após o Pacote Anticrime, é correto:",[
 ("Pode ser decretada de ofício pelo juiz na fase de investigação.","Errada: a decretação depende de requerimento ou representação (art. 311 do CPP)."),
 ("O órgão emissor deverá revisar a necessidade de sua manutenção a cada 90 dias, mediante decisão fundamentada, de ofício.","Correta: art. 316, parágrafo único, do CPP."),
 ("Pode ser decretada nos crimes dolosos com pena máxima igual ou inferior a 4 anos, em qualquer caso.","Errada: exige pena máxima superior a 4 anos, salvo exceções (art. 313)."),
 ("Pode ter como finalidade a antecipação de cumprimento de pena.","Errada: é vedado (art. 313, § 2º).")],1,
 "Para o STF, a falta de revisão em 90 dias não gera soltura automática (SL 1.395).",["CPP:311","CPP:313","CPP:316"]),
Q(PP,"medio","A audiência de custódia deve ser realizada:",[
 ("No prazo de 24 horas após a realização da prisão.","Correta: art. 310 do CPP."),
 ("Em até 5 dias.","Errada: o prazo é de 24 horas."),
 ("Somente para presos por crimes hediondos.","Errada: aplica-se a toda prisão em flagrante."),
 ("Apenas a pedido da defesa.","Errada: é obrigatória.")],0,
 "Na audiência, o juiz relaxa a prisão ilegal, converte em preventiva ou concede liberdade provisória.",["CPP:310"]),
Q(PP,"medio","Considera-se em flagrante delito quem:",[
 ("É perseguido, logo após, pela autoridade, pelo ofendido ou por qualquer pessoa, em situação que faça presumir ser autor da infração.","Correta: art. 302, III, do CPP (flagrante impróprio)."),
 ("É encontrado uma semana depois com objetos do crime.","Errada: o flagrante presumido exige ser encontrado logo depois (art. 302, IV)."),
 ("Confessa o crime dias depois.","Errada: não há flagrante."),
 ("É reconhecido por foto na delegacia.","Errada: não caracteriza flagrante.")],0,
 "Próprio (I e II), impróprio (III) e presumido (IV).",["CPP:302"]),
Q(PP,"medio","São inadmissíveis, devendo ser desentranhadas do processo:",[
 ("As provas ilícitas, assim entendidas as obtidas em violação a normas constitucionais ou legais.","Correta: art. 157 do CPP e art. 5º, LVI, da CF."),
 ("As provas documentais juntadas pela defesa.","Errada: são admissíveis."),
 ("As derivadas das ilícitas, mesmo quando obtidas por fonte independente.","Errada: a fonte independente afasta a contaminação (art. 157, § 1º)."),
 ("Os depoimentos de testemunhas parentes do réu, em qualquer caso.","Errada: não são ilícitos; os parentes podem se recusar a depor (art. 206).")],0,
 "Teoria dos frutos da árvore envenenada, com exceções da fonte independente e da descoberta inevitável.",["CPP:157","CF:5"]),
Q(PP,"facil","No procedimento comum ordinário, recebida a denúncia, o juiz ordenará a citação do acusado para responder à acusação, por escrito, no prazo de:",[
 ("10 dias.","Correta: art. 396 do CPP."),
 ("15 dias.","Errada: o prazo é de 10 dias."),
 ("5 dias.","Errada: o prazo é de 10 dias."),
 ("20 dias.","Errada: o prazo é de 10 dias.")],0,
 "Na resposta à acusação, o réu pode arguir preliminares e arrolar até 8 testemunhas (procedimento ordinário).",["CPP:396","CPP:396-A"]),
Q(PP,"dificil","O juiz absolverá sumariamente o acusado quando verificar:",[
 ("A existência manifesta de causa excludente da ilicitude do fato.","Correta: art. 397, I, do CPP."),
 ("A inimputabilidade por doença mental.","Errada: a inimputabilidade é expressamente excluída do inciso II, pois implica medida de segurança."),
 ("A ausência de defesa técnica.","Errada: gera nulidade, não absolvição."),
 ("A falta de testemunhas da acusação.","Errada: não é hipótese do art. 397.")],0,
 "Hipóteses: excludente de ilicitude, excludente de culpabilidade (salvo inimputabilidade), fato atípico e extinção da punibilidade.",["CPP:397"]),
Q(PP,"medio","Compete ao Tribunal do Júri julgar:",[
 ("Os crimes dolosos contra a vida, tentados ou consumados.","Correta: art. 5º, XXXVIII, d, da CF e art. 74, § 1º, do CPP."),
 ("O latrocínio.","Errada: é crime contra o patrimônio (Súmula 603 do STF)."),
 ("O homicídio culposo.","Errada: só os dolosos."),
 ("Os crimes militares dolosos contra civil praticados por integrantes das Forças Armadas em qualquer contexto.","Errada: há regras específicas da Justiça Militar.")],0,
 "Competência mínima constitucional, que pode ser ampliada pela conexão.",["CF:5","CPP:74"]),
Q(PP,"dificil","Na primeira fase do procedimento do Júri, o juiz impronunciará o acusado quando:",[
 ("Não se convencer da materialidade do fato ou da existência de indícios suficientes de autoria ou de participação.","Correta: art. 414 do CPP."),
 ("Provada a inexistência do fato.","Errada: é absolvição sumária (art. 415, I)."),
 ("Entender que o crime não é doloso contra a vida.","Errada: é desclassificação (art. 419)."),
 ("Houver indícios de autoria e prova da materialidade.","Errada: é pronúncia (art. 413).")],0,
 "Enquanto não extinta a punibilidade, pode ser formulada nova denúncia se houver prova nova (art. 414, parágrafo único).",["CPP:413","CPP:414","CPP:415","CPP:419"]),
Q(PP,"medio","Contra a decisão de pronúncia cabe:",[
 ("Apelação.","Errada: a pronúncia desafia RESE."),
 ("Recurso em sentido estrito.","Correta: art. 581, IV, do CPP."),
 ("Agravo em execução.","Errada: é recurso da LEP."),
 ("Carta testemunhável.","Errada: só cabe da denegação de recurso.")],1,
 "Contra a impronúncia e a absolvição sumária cabe apelação (art. 416).",["CPP:416","CPP:581"]),
Q(PP,"medio","O prazo para interposição de apelação no processo penal é de:",[
 ("5 dias.","Correta: art. 593 do CPP."),
 ("15 dias.","Errada: esse é o prazo do processo civil."),
 ("10 dias.","Errada: 10 dias é o prazo da apelação no JECrim (art. 82, § 1º, da Lei 9.099/1995)."),
 ("2 dias.","Errada: é o prazo dos embargos de declaração no CPP (art. 619).")],0,
 "Apelação: 5 dias para interpor e 8 dias para razões (art. 600).",["CPP:593","CPP:600","CPP:619"]),
Q(PP,"medio","A revisão criminal:",[
 ("Só pode ser requerida antes da extinção da pena.","Errada: pode ser requerida a qualquer tempo, antes ou após a extinção da pena (art. 622)."),
 ("É cabível quando a sentença condenatória for contrária ao texto expresso da lei penal ou à evidência dos autos.","Correta: art. 621, I, do CPP."),
 ("Pode ser proposta pela acusação contra sentença absolutória.","Errada: só existe pro reo."),
 ("Exige o recolhimento do réu à prisão.","Errada: não exige (Súmula 393 do STF).")],1,
 "A revisão criminal é exclusiva da defesa e não tem prazo.",["CPP:621","CPP:622"]),
Q(PP,"medio","O habeas corpus:",[
 ("Pode ser impetrado por qualquer pessoa, em seu favor ou de outrem, bem como pelo Ministério Público.","Correta: art. 654 do CPP."),
 ("Exige advogado.","Errada: dispensa capacidade postulatória."),
 ("É cabível contra punições disciplinares militares quanto ao mérito.","Errada: vedado quanto ao mérito (art. 142, § 2º, da CF)."),
 ("É cabível quando já extinta a pena privativa de liberdade.","Errada: Súmula 695 do STF.")],0,
 "O juiz e os tribunais podem concedê-lo de ofício (art. 654, § 2º).",["CPP:647","CPP:654","CF:142"]),
Q(PP,"dificil","A citação por edital no processo penal, quando o acusado não comparecer nem constituir advogado:",[
 ("Leva ao prosseguimento do processo à revelia.","Errada: o processo e a prescrição ficam suspensos (art. 366)."),
 ("Suspende o processo e o curso do prazo prescricional, podendo o juiz determinar a produção antecipada de provas urgentes.","Correta: art. 366 do CPP."),
 ("Gera a decretação automática da prisão preventiva.","Errada: a preventiva exige fundamentação própria."),
 ("Permite o julgamento sem defensor.","Errada: a defesa técnica é indispensável.")],1,
 "A suspensão da prescrição é limitada ao prazo da pena máxima (Súmula 415 do STJ).",["CPP:366"]),
Q(PP,"medio","No âmbito dos Juizados Especiais Criminais, a transação penal:",[
 ("É cabível para crimes com pena máxima superior a 2 anos.","Errada: aplica-se às infrações de menor potencial ofensivo."),
 ("Consiste na aplicação imediata de pena restritiva de direitos ou multa, proposta pelo Ministério Público.","Correta: art. 76 da Lei 9.099/1995."),
 ("Gera reincidência.","Errada: não gera reincidência nem consta de certidão de antecedentes (art. 76, §§ 4º e 6º)."),
 ("Pode ser oferecida a quem já foi beneficiado nos últimos 10 anos.","Errada: o prazo de impedimento é de 5 anos.")],1,
 "Infração de menor potencial ofensivo: pena máxima não superior a 2 anos (art. 61).",["LJE:61","LJE:76"]),
Q(PP,"medio","A suspensão condicional do processo (art. 89 da Lei 9.099/1995) é cabível nos crimes em que a pena mínima cominada for:",[
 ("Igual ou inferior a 1 ano.","Correta: art. 89 da Lei 9.099/1995."),
 ("Igual ou inferior a 2 anos.","Errada: o critério é pena mínima de até 1 ano."),
 ("Inferior a 4 anos.","Errada: esse é critério do ANPP."),
 ("Qualquer, desde que o réu seja primário.","Errada: há limite de pena.")],0,
 "Período de prova de 2 a 4 anos; não se aplica aos crimes da Lei Maria da Penha (Súmula 536 do STJ).",["LJE:89"]),

# ------------------------------------------------ TRABALHO
Q(T,"facil","Considera-se empregado, nos termos da CLT:",[
 ("Toda pessoa física que prestar serviços de natureza não eventual a empregador, sob a dependência deste e mediante salário.","Correta: art. 3º da CLT."),
 ("Toda pessoa jurídica que preste serviços.","Errada: o empregado é sempre pessoa física."),
 ("O trabalhador autônomo com exclusividade, em qualquer caso.","Errada: a exclusividade não gera vínculo por si só (art. 442-B)."),
 ("Somente quem tem carteira assinada.","Errada: a relação de emprego decorre dos fatos (primazia da realidade).")],0,
 "Requisitos: pessoa física, pessoalidade, não eventualidade, onerosidade e subordinação.",["CLT:2","CLT:3"]),
Q(T,"medio","Sobre a duração do trabalho, é correto:",[
 ("A duração normal não excederá 8 horas diárias, podendo ser acrescida de horas extras em número não excedente de 2.","Correta: arts. 58 e 59 da CLT."),
 ("A hora extra deve ser remunerada com adicional mínimo de 20%.","Errada: o adicional mínimo é de 50% (CF, art. 7º, XVI)."),
 ("O banco de horas só pode ser pactuado por convenção coletiva.","Errada: admite acordo individual escrito, se compensado em até 6 meses (art. 59, § 5º)."),
 ("Não se computam variações de horário no registro de ponto, em qualquer quantidade.","Errada: o limite é de 5 minutos, observado o máximo de 10 diários (art. 58, § 1º).")],0,
 "Banco de horas: anual por negociação coletiva; semestral por acordo individual escrito.",["CLT:58","CLT:59","CF:7"]),
Q(T,"medio","O intervalo intrajornada para trabalho contínuo superior a 6 horas:",[
 ("É de no mínimo 1 hora e, salvo acordo ou convenção coletiva em contrário, não poderá exceder 2 horas.","Correta: art. 71 da CLT."),
 ("É de 15 minutos.","Errada: 15 minutos é para jornadas entre 4 e 6 horas (art. 71, § 1º)."),
 ("Se suprimido, gera pagamento de 1 hora integral com natureza salarial.","Errada: após a Reforma, paga-se só o período suprimido, com natureza indenizatória (art. 71, § 4º)."),
 ("Pode ser suprimido por acordo individual.","Errada: a convenção coletiva pode reduzir a 30 minutos (art. 611-A, III), não o acordo individual.")],0,
 "Supressão: pagamento indenizatório apenas do período suprimido, com acréscimo de 50%.",["CLT:71","CLT:611-A"]),
Q(T,"medio","As férias:",[
 ("Podem ser fracionadas em até 3 períodos, desde que um deles não seja inferior a 14 dias corridos e os demais não sejam inferiores a 5 dias corridos cada um.","Correta: art. 134, § 1º, da CLT."),
 ("Devem sempre ser gozadas em período único.","Errada: a Reforma permitiu o fracionamento em até 3 períodos."),
 ("Podem começar em qualquer dia, inclusive na véspera de feriado.","Errada: é vedado o início nos 2 dias que antecedem feriado ou DSR (art. 134, § 3º)."),
 ("Não geram direito a adicional.","Errada: há o terço constitucional (CF, art. 7º, XVII).")],0,
 "O pagamento das férias deve ocorrer até 2 dias antes do início (art. 145).",["CLT:134","CLT:145","CF:7"]),
Q(T,"facil","O aviso-prévio proporcional ao tempo de serviço:",[
 ("É de 30 dias, acrescido de 3 dias por ano de serviço prestado na mesma empresa, até o máximo de 60 dias, totalizando até 90 dias.","Correta: Lei 12.506/2011 e art. 7º, XXI, da CF."),
 ("É sempre de 30 dias.","Errada: há proporcionalidade."),
 ("É de 8 dias para todos os empregados.","Errada: a CF fixou mínimo de 30 dias."),
 ("Pode ser dispensado pelo empregador sem pagamento.","Errada: a falta do aviso gera o pagamento correspondente (art. 487, § 1º).")],0,
 "O TST entende que a proporcionalidade beneficia apenas o empregado.",["CLT:487","CF:7"]),
Q(T,"medio","Constitui justa causa para rescisão do contrato pelo empregador:",[
 ("O ato de improbidade.","Correta: art. 482, a, da CLT."),
 ("A gravidez da empregada.","Errada: é discriminação vedada."),
 ("O ajuizamento de reclamação trabalhista.","Errada: é exercício de direito."),
 ("Uma única falta justificada por atestado médico.","Errada: não configura desídia.")],0,
 "A perda da habilitação profissional por conduta dolosa também é justa causa (art. 482, m).",["CLT:482"]),
Q(T,"medio","A rescisão do contrato de trabalho por acordo entre empregado e empregador (art. 484-A da CLT) garante:",[
 ("Metade do aviso-prévio, se indenizado, e da indenização sobre o FGTS, e as demais verbas trabalhistas na integralidade.","Correta: art. 484-A, I e II, da CLT."),
 ("Acesso ao seguro-desemprego.","Errada: não autoriza o seguro-desemprego (art. 484-A, § 2º)."),
 ("Saque integral do FGTS.","Errada: o saque é limitado a 80% dos depósitos (art. 484-A, § 1º)."),
 ("Multa de 40% do FGTS integral.","Errada: a multa é de 20%.")],0,
 "Distrato: metade do aviso e da multa, saque de 80% do FGTS, sem seguro-desemprego.",["CLT:484-A"]),
Q(T,"dificil","Sobre a estabilidade da gestante, é correto:",[
 ("Depende da comunicação prévia ao empregador.","Errada: o desconhecimento do empregador não afasta o direito (Súmula 244, I, do TST)."),
 ("É vedada a dispensa arbitrária desde a confirmação da gravidez até 5 meses após o parto, inclusive no contrato por prazo determinado.","Correta: ADCT, art. 10, II, b, e Súmula 244, III, do TST."),
 ("Não se aplica à empregada doméstica.","Errada: aplica-se (LC 150/2015, art. 25, parágrafo único)."),
 ("Não alcança a gravidez durante o aviso-prévio.","Errada: alcança (art. 391-A da CLT).")],1,
 "Para o STF (Tema 497), basta a gravidez anterior à dispensa sem justa causa.",["CLT:391-A"]),
Q(T,"medio","O adicional de insalubridade:",[
 ("É de 10%, 20% ou 40%, conforme o grau mínimo, médio ou máximo.","Correta: art. 192 da CLT."),
 ("É sempre de 30% sobre o salário-base.","Errada: 30% é o adicional de periculosidade (art. 193, § 1º)."),
 ("Pode ser cumulado com o de periculosidade.","Errada: o empregado deve optar (art. 193, § 2º; Tema 17 do TST)."),
 ("É devido independentemente de perícia.","Errada: exige perícia (art. 195), salvo situações específicas.")],0,
 "Insalubridade: 10/20/40%. Periculosidade: 30% sobre o salário-base.",["CLT:192","CLT:193","CLT:195"]),
Q(T,"medio","O teletrabalho, conforme a CLT:",[
 ("Exige que o trabalho seja prestado exclusivamente fora das dependências do empregador.","Errada: o comparecimento, ainda que habitual, não descaracteriza (art. 75-B, § 1º)."),
 ("É a prestação de serviços fora das dependências do empregador, de maneira preponderante ou não, com uso de tecnologias de informação e comunicação, que não configure trabalho externo.","Correta: art. 75-B da CLT."),
 ("Não admite contrato por produção.","Errada: admite contratação por jornada ou por produção ou tarefa (art. 75-B, § 2º)."),
 ("Dispensa previsão no contrato.","Errada: deve constar expressamente do contrato (art. 75-C).")],1,
 "Teletrabalho por produção ou tarefa fica fora do controle de jornada (art. 62, III).",["CLT:62","CLT:75-B","CLT:75-C"]),
Q(T,"dificil","Quanto à prescrição trabalhista, é correto:",[
 ("O prazo é de 5 anos até o limite de 2 anos após a extinção do contrato.","Correta: art. 7º, XXIX, da CF e art. 11 da CLT."),
 ("O prazo é de 2 anos durante o contrato.","Errada: durante o contrato, retroage 5 anos."),
 ("Não corre contra menores de 18 anos, nem contra maiores.","Errada: não corre contra menores (art. 440), mas corre contra maiores."),
 ("A prescrição intercorrente não se aplica ao processo do trabalho.","Errada: aplica-se, em 2 anos (art. 11-A).")],0,
 "Prescrição bienal (após o fim do contrato) e quinquenal (retroativa ao ajuizamento).",["CLT:11","CLT:11-A","CLT:440","CF:7"]),
Q(T,"medio","A convenção coletiva e o acordo coletivo de trabalho têm prevalência sobre a lei quando dispuserem sobre:",[
 ("Pacto quanto à jornada de trabalho, observados os limites constitucionais.","Correta: art. 611-A, I, da CLT."),
 ("Redução do salário mínimo.","Errada: é objeto ilícito (art. 611-B, IV)."),
 ("Supressão do FGTS.","Errada: é objeto ilícito (art. 611-B, III)."),
 ("Normas de saúde, higiene e segurança previstas em NR.","Errada: é objeto ilícito (art. 611-B, XVII).")],0,
 "O STF validou o negociado sobre o legislado, respeitados os direitos absolutamente indisponíveis (Tema 1.046).",["CLT:611-A","CLT:611-B"]),
Q(T,"medio","Sobre a terceirização, conforme a Lei 6.019/1974 alterada e o entendimento do STF:",[
 ("É ilícita a terceirização da atividade-fim.","Errada: o STF admitiu a terceirização de qualquer atividade (ADPF 324 e Tema 725)."),
 ("A contratante é subsidiariamente responsável pelas obrigações trabalhistas referentes ao período em que ocorrer a prestação de serviços.","Correta: art. 5º-A, § 5º, da Lei 6.019/1974."),
 ("A contratante responde solidariamente em qualquer hipótese.","Errada: a responsabilidade é subsidiária."),
 ("Forma-se vínculo direto com a tomadora automaticamente.","Errada: não há vínculo automático.")],1,
 "Na Administração Pública, a responsabilidade depende de prova da culpa na fiscalização (Tema 246 do STF).",[]),
Q(T,"facil","O 13º salário:",[
 ("Tem por base a remuneração integral ou o valor da aposentadoria.","Correta: art. 7º, VIII, da CF."),
 ("É devido apenas a quem trabalhou 12 meses completos.","Errada: é proporcional (1/12 por mês ou fração igual ou superior a 15 dias)."),
 ("É pago em parcela única em dezembro, obrigatoriamente.","Errada: a 1ª parcela é paga entre fevereiro e novembro."),
 ("Não é devido na dispensa por justa causa proporcionalmente, salvo acordo.","Errada: na justa causa o proporcional não é devido, independentemente de acordo.")],0,
 "Na justa causa, perde-se o 13º proporcional.",["CF:7"]),
Q(T,"medio","O contrato de trabalho intermitente:",[
 ("Exige jornada mínima semanal de 20 horas.","Errada: não há jornada mínima."),
 ("É aquele em que a prestação de serviços, com subordinação, não é contínua, ocorrendo com alternância de períodos de prestação e inatividade.","Correta: art. 443, § 3º, da CLT."),
 ("Garante ao empregado remuneração mensal mínima, mesmo sem convocação.","Errada: o período de inatividade não é remunerado (art. 452-A, § 5º)."),
 ("Dispensa contrato escrito.","Errada: deve ser celebrado por escrito (art. 452-A).")],1,
 "O período de inatividade não é tempo à disposição (art. 452-A, § 5º).",["CLT:443","CLT:452-A"]),

# ------------------------------------------------ PROCESSO DO TRABALHO
Q(PT,"facil","A reclamação trabalhista, quando escrita, deverá conter:",[
 ("Pedido certo, determinado e com indicação de seu valor.","Correta: art. 840, § 1º, da CLT."),
 ("Apenas a narrativa dos fatos.","Errada: exige pedido líquido."),
 ("Obrigatoriamente o rol de testemunhas.","Errada: não é requisito."),
 ("Assinatura de advogado, sempre.","Errada: há jus postulandi (art. 791).")],0,
 "Pedidos sem valor são extintos sem resolução de mérito (art. 840, § 3º).",["CLT:791","CLT:840"]),
Q(PT,"medio","O jus postulandi na Justiça do Trabalho:",[
 ("Alcança o recurso de revista no TST.","Errada: não alcança recursos de competência do TST (Súmula 425 do TST)."),
 ("Permite que empregados e empregadores reclamem pessoalmente e acompanhem suas reclamações até o final nas instâncias ordinárias.","Correta: art. 791 da CLT e Súmula 425 do TST."),
 ("Aplica-se à ação rescisória.","Errada: Súmula 425 do TST exclui."),
 ("Aplica-se ao processo de homologação de acordo extrajudicial.","Errada: exige advogado distinto para cada parte (art. 855-B).")],1,
 "Não se aplica a ação rescisória, ação cautelar, mandado de segurança e recursos ao TST.",["CLT:791","CLT:855-B"]),
Q(PT,"medio","O não comparecimento do reclamante à audiência inaugural importa:",[
 ("Revelia.","Errada: revelia é do reclamado."),
 ("Arquivamento da reclamação, com condenação ao pagamento de custas, salvo comprovação, em 15 dias, de motivo legalmente justificável.","Correta: art. 844, caput e § 2º, da CLT."),
 ("Confissão ficta quanto à matéria de fato, sempre.","Errada: na inaugural, a consequência é o arquivamento."),
 ("Extinção com resolução de mérito.","Errada: o arquivamento é sem resolução de mérito.")],1,
 "O pagamento das custas é condição para nova ação (art. 844, § 3º); o STF validou a cobrança das custas mesmo do beneficiário da justiça gratuita (ADI 5.766).",["CLT:844"]),
Q(PT,"medio","No processo do trabalho, os recursos:",[
 ("Têm, em regra, efeito meramente devolutivo.","Correta: art. 899 da CLT."),
 ("Têm sempre efeito suspensivo.","Errada: a regra é o efeito devolutivo."),
 ("Têm prazo de 15 dias.","Errada: o prazo geral é de 8 dias (Lei 5.584/1970, art. 6º)."),
 ("Dispensam depósito recursal.","Errada: o depósito recursal é exigido do empregador (art. 899, § 1º).")],0,
 "Prazo de 8 dias para recurso ordinário, revista, agravo de petição e agravo de instrumento.",["CLT:899"]),
Q(PT,"medio","Das decisões interlocutórias no processo do trabalho:",[
 ("Cabe agravo de instrumento imediato.","Errada: no processo do trabalho, o agravo de instrumento só serve para destrancar recursos (art. 897, b)."),
 ("Não cabe recurso imediato, permitindo-se a apreciação do merecimento em recurso da decisão definitiva.","Correta: art. 893, § 1º, da CLT."),
 ("Cabe recurso ordinário em qualquer caso.","Errada: só nas exceções da Súmula 214 do TST."),
 ("Cabe embargos infringentes.","Errada: não é a regra.")],1,
 "Exceções da Súmula 214 do TST: decisão contrária a súmula/OJ do TST, decisão suscetível de recurso para o mesmo tribunal e acolhimento de incompetência territorial com remessa para TRT distinto.",["CLT:893","CLT:897"]),
Q(PT,"medio","O depósito recursal:",[
 ("É exigido do reclamante.","Errada: só do empregador recorrente."),
 ("É reduzido pela metade para entidades sem fins lucrativos, empregadores domésticos, microempreendedores individuais, microempresas e empresas de pequeno porte.","Correta: art. 899, § 9º, da CLT."),
 ("Não pode ser substituído por fiança bancária.","Errada: pode ser substituído por fiança bancária ou seguro garantia judicial (art. 899, § 11)."),
 ("É exigido dos beneficiários da justiça gratuita.","Errada: são isentos (art. 899, § 10).")],1,
 "Isentos: beneficiários da gratuidade, entidades filantrópicas e empresas em recuperação judicial.",["CLT:899"]),
Q(PT,"facil","O prazo para interposição de recurso ordinário na Justiça do Trabalho é de:",[
 ("8 dias.","Correta: art. 895 da CLT."),
 ("15 dias.","Errada: é o prazo da apelação no CPC."),
 ("5 dias.","Errada: é o prazo dos embargos de declaração trabalhistas (art. 897-A)."),
 ("10 dias.","Errada: não corresponde ao prazo legal.")],0,
 "Prazos trabalhistas contam-se em dias úteis (art. 775).",["CLT:775","CLT:895","CLT:897-A"]),
Q(PT,"medio","No procedimento sumaríssimo trabalhista:",[
 ("Aplica-se às causas cujo valor não exceda 40 vezes o salário mínimo.","Correta: art. 852-A da CLT."),
 ("Admite citação por edital.","Errada: é vedada (art. 852-B, II)."),
 ("Cada parte pode ouvir até 6 testemunhas.","Errada: o limite é de 2 testemunhas (art. 852-H, § 2º)."),
 ("Aplica-se às demandas em que é parte a Administração Pública direta.","Errada: estão excluídas (art. 852-A, parágrafo único).")],0,
 "Até 2 salários mínimos: rito sumário (Lei 5.584/1970); até 40: sumaríssimo; acima: ordinário.",["CLT:852-A","CLT:852-B","CLT:852-H"]),
Q(PT,"dificil","O recurso de revista no procedimento sumaríssimo somente será admitido por:",[
 ("Contrariedade a súmula de jurisprudência uniforme do TST ou a súmula vinculante do STF e por violação direta da Constituição Federal.","Correta: art. 896, § 9º, da CLT."),
 ("Divergência jurisprudencial entre TRTs.","Errada: não cabe no sumaríssimo."),
 ("Violação de lei federal.","Errada: não cabe no sumaríssimo."),
 ("Qualquer fundamento.","Errada: as hipóteses são restritas.")],0,
 "Na execução, a revista só cabe por ofensa direta e literal à CF (art. 896, § 2º), salvo execuções fiscais e CNDT.",["CLT:896"]),
Q(PT,"medio","Os honorários advocatícios de sucumbência na Justiça do Trabalho:",[
 ("São devidos apenas na assistência sindical.","Errada: a Reforma Trabalhista instituiu honorários sucumbenciais gerais."),
 ("São fixados entre o mínimo de 5% e o máximo de 15% sobre o valor que resultar da liquidação da sentença.","Correta: art. 791-A da CLT."),
 ("São fixados entre 10% e 20%.","Errada: esse é o parâmetro do CPC."),
 ("Não são devidos em reconvenção.","Errada: são devidos também na reconvenção (art. 791-A, § 5º).")],1,
 "O STF (ADI 5.766) afastou a cobrança do beneficiário da gratuidade com créditos obtidos no processo.",["CLT:791-A"]),
Q(PT,"medio","O processo de jurisdição voluntária para homologação de acordo extrajudicial:",[
 ("Pode ser iniciado por petição de apenas uma das partes.","Errada: exige petição conjunta (art. 855-B)."),
 ("Exige petição conjunta, sendo obrigatória a representação das partes por advogado, que não pode ser comum.","Correta: art. 855-B da CLT."),
 ("Suspende o prazo para pagamento das verbas rescisórias.","Errada: não prejudica o prazo do art. 477, § 6º (art. 855-C)."),
 ("Obriga o juiz a homologar o acordo.","Errada: o juiz pode recusar a homologação (Súmula 418 do TST).")],1,
 "A petição suspende o prazo prescricional quanto aos direitos nela especificados (art. 855-E).",["CLT:855-B","CLT:855-C","CLT:855-E"]),
Q(PT,"medio","Na execução trabalhista, os embargos à execução:",[
 ("Têm prazo de 15 dias.","Errada: o prazo é de 5 dias após garantida a execução (art. 884)."),
 ("Podem ser apresentados no prazo de 5 dias após garantida a execução ou penhorados os bens.","Correta: art. 884 da CLT."),
 ("Dispensam a garantia do juízo para qualquer executado.","Errada: dispensa-se para entidades filantrópicas e seus diretores (art. 884, § 6º)."),
 ("São julgados pelo TST.","Errada: são julgados pelo juiz da execução.")],1,
 "Da decisão nos embargos cabe agravo de petição (art. 897, a).",["CLT:884","CLT:897"]),
Q(PT,"medio","A Justiça do Trabalho é competente para processar e julgar:",[
 ("As ações oriundas da relação de trabalho, inclusive as ações de indenização por dano moral ou patrimonial decorrentes da relação de trabalho.","Correta: art. 114, I e VI, da CF."),
 ("As causas entre o Poder Público e servidores estatutários.","Errada: ADI 3.395 excluiu os estatutários."),
 ("As ações penais por crimes contra a organização do trabalho.","Errada: a Justiça do Trabalho não tem competência criminal (ADI 3.684)."),
 ("As ações previdenciárias contra o INSS.","Errada: competência da Justiça Federal ou estadual delegada.")],0,
 "A EC 45/2004 ampliou a competência trabalhista.",["CF:114"]),
Q(PT,"dificil","A exceção de incompetência territorial no processo do trabalho:",[
 ("Deve ser arguida na audiência inaugural, oralmente.","Errada: deve ser apresentada em 5 dias da notificação, antes da audiência (art. 800)."),
 ("Deve ser apresentada no prazo de 5 dias a contar da notificação, antes da audiência, em peça que sinalize a existência da exceção.","Correta: art. 800 da CLT."),
 ("Pode ser declarada de ofício.","Errada: é incompetência relativa."),
 ("Não suspende o processo.","Errada: protocolada a petição, suspende-se o processo e não se realiza a audiência (art. 800, § 1º).")],1,
 "A competência territorial trabalhista é, em regra, a do local da prestação de serviços (art. 651).",["CLT:651","CLT:800"]),
Q(PT,"medio","A prova testemunhal no procedimento ordinário trabalhista admite até:",[
 ("3 testemunhas para cada parte.","Correta: art. 821 da CLT."),
 ("2 testemunhas para cada parte.","Errada: esse é o limite do sumaríssimo."),
 ("6 testemunhas para cada parte.","Errada: não corresponde ao ordinário (o inquérito para apuração de falta grave admite 6)."),
 ("10 testemunhas para cada parte.","Errada: é o limite do CPC.")],0,
 "No inquérito para apuração de falta grave, até 6 testemunhas por parte.",["CLT:821"]),
Q(PT,"medio","O inquérito para apuração de falta grave:",[
 ("É ajuizado pelo empregado estável contra o empregador.","Errada: é ajuizado pelo empregador."),
 ("Deve ser instaurado pelo empregador em até 30 dias contados da suspensão do empregado estável.","Correta: art. 853 da CLT e Súmula 403 do STF."),
 ("É necessário para a dispensa de qualquer empregado.","Errada: só dos estáveis que a lei exige (ex.: dirigente sindical)."),
 ("Pode ser ajuizado em até 2 anos da suspensão.","Errada: o prazo decadencial é de 30 dias.")],1,
 "O prazo de 30 dias é decadencial (Súmula 403 do STF).",["CLT:853"]),
Q(PT,"facil","Os embargos de declaração no processo do trabalho devem ser opostos no prazo de:",[
 ("5 dias.","Correta: art. 897-A da CLT."),
 ("8 dias.","Errada: é o prazo geral dos recursos."),
 ("2 dias.","Errada: é o prazo do CPP."),
 ("15 dias.","Errada: não corresponde à CLT.")],0,
 "Os embargos interrompem o prazo para outros recursos, salvo se intempestivos, irregular a representação ou ausente a assinatura (art. 897-A, § 3º).",["CLT:897-A"]),
Q(PT,"medio","A execução trabalhista pode ser promovida de ofício pelo juiz:",[
 ("Em qualquer caso.","Errada: após a Reforma, de ofício apenas quando as partes não estiverem representadas por advogado (art. 878)."),
 ("Apenas nos casos em que as partes não estiverem representadas por advogado.","Correta: art. 878 da CLT."),
 ("Nunca.","Errada: há a hipótese do art. 878."),
 ("Apenas a requerimento do Ministério Público.","Errada: a execução é promovida pelas partes.")],1,
 "A Reforma Trabalhista restringiu o impulso oficial na execução.",["CLT:878"]),
Q(PT,"medio","O incidente de desconsideração da personalidade jurídica na Justiça do Trabalho:",[
 ("Não se aplica ao processo do trabalho.","Errada: aplica-se (art. 855-A da CLT)."),
 ("Aplica-se ao processo do trabalho, e da decisão interlocutória na fase de execução cabe agravo de petição, independentemente de garantia do juízo.","Correta: art. 855-A, § 1º, II, da CLT."),
 ("Suspende o processo sem possibilidade de tutela de urgência.","Errada: admite tutela de urgência (art. 855-A, § 2º)."),
 ("Só pode ser instaurado de ofício.","Errada: segue o CPC, mediante requerimento.")],1,
 "Na fase de cognição, a decisão não é recorrível de imediato (art. 855-A, § 1º, I).",["CLT:855-A"]),
]
