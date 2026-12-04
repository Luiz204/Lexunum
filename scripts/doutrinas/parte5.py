# Conteúdo autoral de estudo — Lex Unum. Processo do Trabalho e Filosofia do Direito.
from parte1 import T

DADOS = {
"processual-trabalho": [
T("Princípios e Competência", """
O processo do trabalho é marcado pela simplicidade, oralidade, concentração dos atos em audiência e busca da conciliação, que deve ser proposta na abertura da audiência e antes do julgamento (CLT, arts. 846 e 850). O CPC aplica-se apenas de forma supletiva e subsidiária, quando houver omissão e compatibilidade com as normas trabalhistas (CLT, art. 769; CPC, art. 15).

Desde a EC 45/2004, a Justiça do Trabalho julga as ações oriundas da relação de trabalho, inclusive indenizações por dano moral ou patrimonial, ações sobre representação sindical, greve e multas aplicadas pela fiscalização (CF, art. 114). O STF, porém, excluiu as causas entre o Poder Público e servidores estatutários (ADI 3.395) e afastou a competência penal (ADI 3.684).

A competência territorial é, em regra, a do local da prestação dos serviços, ainda que o empregado tenha sido contratado em outro lugar (CLT, art. 651). A exceção de incompetência territorial deve ser apresentada em 5 dias da notificação, antes da audiência, e suspende o processo até a decisão (art. 800).
""", [
 "CPC: aplicação supletiva e subsidiária (CLT, art. 769; CPC, art. 15).",
 "Competência material ampliada pela EC 45/2004 (CF, art. 114).",
 "Foro: local da prestação de serviços (CLT, art. 651).",
 "Exceção de incompetência territorial: 5 dias da notificação (CLT, art. 800).",
], [
 "Servidores estatutários: competência da Justiça comum (ADI 3.395).",
 "A Justiça do Trabalho não tem competência criminal (ADI 3.684).",
 "A conciliação deve ser tentada em dois momentos da audiência (arts. 846 e 850).",
], ["CLT:651","CLT:769","CLT:800","CLT:846","CLT:850","CF:114","CPC:15"]),
T("Reclamação, Audiência e Provas", """
A reclamação pode ser escrita ou verbal. Quando escrita, deve conter pedido certo, determinado e com indicação do valor; pedidos sem valor são extintos sem resolução do mérito (CLT, art. 840, §§ 1º e 3º). As partes podem atuar sem advogado (jus postulandi), mas não em ação rescisória, ação cautelar, mandado de segurança e recursos de competência do TST (art. 791; Súmula 425 do TST).

A ausência do reclamante à audiência gera arquivamento e condenação em custas, ainda que beneficiário da justiça gratuita, salvo motivo justificado comprovado em 15 dias; a ausência do reclamado gera revelia e confissão quanto à matéria de fato (art. 844). Se o advogado do reclamado estiver presente, a contestação e os documentos serão aceitos (art. 844, § 5º).

Cada parte pode indicar até 3 testemunhas no rito ordinário, 2 no sumaríssimo e até 6 no inquérito para apuração de falta grave (arts. 821 e 852-H). O procedimento sumaríssimo abrange causas até 40 salários mínimos, veda a citação por edital e exclui a Administração Pública direta, autárquica e fundacional (arts. 852-A e 852-B).
""", [
 "Pedido líquido na reclamação escrita (art. 840, § 1º).",
 "Arquivamento x revelia: art. 844.",
 "Testemunhas: 3 (ordinário), 2 (sumaríssimo), 6 (inquérito) — arts. 821 e 852-H.",
 "Sumaríssimo: até 40 salários mínimos (art. 852-A).",
], [
 "O preposto não precisa ser empregado do reclamado (art. 843, § 3º).",
 "O pagamento das custas do arquivamento é condição para nova ação (art. 844, § 3º).",
 "No sumaríssimo, a citação por edital é vedada (art. 852-B, II).",
], ["CLT:791","CLT:821","CLT:840","CLT:843","CLT:844","CLT:852-A","CLT:852-B","CLT:852-H"]),
T("Recursos Trabalhistas", """
Os recursos trabalhistas têm, em regra, efeito meramente devolutivo e prazo uniforme de 8 dias, contados em dias úteis (CLT, arts. 775 e 899; Lei 5.584/1970, art. 6º). As decisões interlocutórias não são recorríveis de imediato, ficando sua impugnação para o recurso contra a decisão definitiva, salvo as exceções da Súmula 214 do TST (art. 893, § 1º).

O recurso ordinário impugna sentenças das Varas e acórdãos dos TRTs em sua competência originária (art. 895). O recurso de revista, dirigido ao TST, cabe por divergência jurisprudencial ou violação literal de lei federal ou da Constituição e exige transcendência (art. 896 e 896-A); no sumaríssimo, apenas por contrariedade a súmula do TST, súmula vinculante do STF ou violação direta da Constituição (art. 896, § 9º).

O agravo de instrumento trabalhista serve apenas para destrancar recurso denegado (art. 897, b), e o agravo de petição impugna decisões na execução (art. 897, a). O depósito recursal é exigido do empregador recorrente, reduzido pela metade para entidades sem fins lucrativos, empregadores domésticos, MEI, ME e EPP, e dispensado para beneficiários da gratuidade, entidades filantrópicas e empresas em recuperação judicial (art. 899, §§ 9º e 10).
""", [
 "Prazo geral de 8 dias; embargos de declaração em 5 dias (arts. 895 e 897-A).",
 "Interlocutórias: irrecorríveis de imediato (art. 893, § 1º).",
 "Revista exige transcendência (art. 896-A).",
 "Depósito recursal: só do empregador (art. 899).",
], [
 "Agravo de instrumento trabalhista não ataca interlocutória: só destranca recurso.",
 "Depósito recursal pode ser substituído por fiança bancária ou seguro garantia (art. 899, § 11).",
 "Revista no sumaríssimo: hipóteses restritas do art. 896, § 9º.",
], ["CLT:775","CLT:893","CLT:895","CLT:896","CLT:896-A","CLT:897","CLT:897-A","CLT:899"]),
T("Execução Trabalhista", """
A execução das decisões trabalhistas pode ser promovida pelas partes e, de ofício, pelo juiz apenas quando as partes não estiverem representadas por advogado (CLT, art. 878). Na liquidação, o juiz pode abrir prazo comum de 8 dias para impugnação fundamentada dos cálculos (art. 879, § 2º).

Garantida a execução ou penhorados os bens, o executado tem 5 dias para apresentar embargos, cabendo igual prazo ao exequente para impugnação (art. 884). A garantia não é exigida das entidades filantrópicas e de quem compõe ou compôs a sua diretoria (art. 884, § 6º). Da decisão sobre os embargos cabe agravo de petição (art. 897, a).

O incidente de desconsideração da personalidade jurídica do CPC aplica-se ao processo do trabalho; na fase de execução, cabe agravo de petição independentemente de garantia do juízo (art. 855-A). A prescrição intercorrente ocorre em 2 anos, contados de quando o exequente deixa de cumprir determinação judicial no curso da execução (art. 11-A).
""", [
 "Execução de ofício só sem advogado (art. 878).",
 "Embargos à execução: 5 dias, com garantia (art. 884).",
 "Desconsideração: incidente do CPC aplicável (art. 855-A).",
 "Prescrição intercorrente de 2 anos (art. 11-A).",
], [
 "A Reforma Trabalhista restringiu o impulso oficial da execução.",
 "Contra decisão na execução, o recurso é o agravo de petição.",
 "Prescrição intercorrente pode ser declarada de ofício (art. 11-A, § 2º).",
], ["CLT:11-A","CLT:855-A","CLT:878","CLT:879","CLT:884","CLT:897"]),
],
"filosofia": [
T("Jusnaturalismo e Positivismo", """
O jusnaturalismo sustenta a existência de um direito anterior e superior ao direito posto, cuja fonte seria a natureza (na tradição grega), Deus (na tradição medieval de Santo Agostinho e São Tomás de Aquino) ou a razão humana (no jusnaturalismo moderno de Grotius, Locke e Kant). Para essa corrente, a lei injusta não obriga plenamente, porque direito e moral estão necessariamente ligados.

O positivismo jurídico separa o direito como ele é do direito como deveria ser. Hans Kelsen, na Teoria Pura do Direito, buscou purificar a ciência jurídica de elementos morais, políticos e sociológicos, concebendo o ordenamento como uma estrutura escalonada em que cada norma retira validade de outra superior, até a norma fundamental pressuposta. Herbert Hart descreveu o direito como união de regras primárias (de conduta) e secundárias (de reconhecimento, alteração e julgamento) e admitiu discricionariedade judicial nos casos difíceis.

Depois da Segunda Guerra, a fórmula de Radbruch sintetizou uma posição intermediária: o direito positivo prevalece, mesmo injusto, salvo quando a injustiça atinge grau insuportável, caso em que a lei deve ceder à justiça.
""", [
 "Jusnaturalismo: direito natural como critério do direito positivo.",
 "Kelsen: pureza metodológica, pirâmide normativa e norma fundamental.",
 "Hart: regras primárias e secundárias; regra de reconhecimento.",
 "Radbruch: a injustiça extrema não é direito.",
], [
 "Validade, para Kelsen, não depende do conteúdo moral da norma.",
 "Regra de reconhecimento é o critério de identificação do direito válido em Hart.",
 "A fórmula de Radbruch foi aplicada em julgamentos do pós-guerra.",
]),
T("Pós-positivismo, Princípios e Ponderação", """
O pós-positivismo reaproxima direito e moral sem retornar ao jusnaturalismo, reconhecendo força normativa aos princípios. Ronald Dworkin criticou Hart ao afirmar que o direito não se esgota em regras: os princípios têm dimensão de peso, e o juiz, mesmo nos casos difíceis, deve buscar a resposta correta à luz da integridade do direito (a figura do juiz Hércules e a metáfora do romance em cadeia).

Robert Alexy distinguiu regras e princípios qualitativamente. Regras são mandamentos definitivos, aplicados por subsunção: valem ou não valem. Princípios são mandamentos de otimização, que ordenam que algo seja realizado na maior medida possível dentro das possibilidades fáticas e jurídicas; suas colisões resolvem-se pela ponderação, estruturada pela proporcionalidade (adequação, necessidade e proporcionalidade em sentido estrito).

No Brasil, essas teorias influenciaram o constitucionalismo contemporâneo e aparecem na fundamentação das decisões; o CPC exige que, havendo colisão de normas, o juiz justifique os critérios gerais da ponderação (art. 489, § 2º).
""", [
 "Dworkin: princípios têm peso; tese da resposta correta.",
 "Alexy: princípios como mandamentos de otimização.",
 "Proporcionalidade: adequação, necessidade e proporcionalidade estrita.",
 "CPC, art. 489, § 2º: dever de justificar a ponderação.",
], [
 "Regras: tudo-ou-nada; princípios: dimensão de peso.",
 "A colisão de regras resolve-se por invalidade ou exceção; a de princípios, por ponderação.",
 "Hart x Dworkin: discricionariedade forte x resposta correta.",
], ["CPC:489"]),
T("Teorias da Justiça", """
Aristóteles, na Ética a Nicômaco, distinguiu a justiça distributiva, que reparte honras e bens segundo uma proporção geométrica, conforme o mérito, da justiça corretiva ou comutativa, que restabelece a igualdade aritmética nas trocas e nos danos. A equidade corrige a lei onde ela falha por causa de sua generalidade.

O utilitarismo de Bentham e Mill avalia ações e instituições pela maximização do bem-estar agregado. John Rawls, em Uma Teoria da Justiça, criticou o utilitarismo por não levar a sério a separação entre as pessoas e propôs que os princípios de justiça fossem escolhidos na posição original, sob o véu da ignorância: o princípio da liberdade igual e o princípio da diferença, que admite desigualdades apenas se beneficiarem os menos favorecidos e estiverem ligadas a posições abertas a todos.

Robert Nozick respondeu com uma teoria libertária, em que a justiça depende da legitimidade da aquisição e da transferência dos bens, e não de um padrão de distribuição. Amartya Sen e Martha Nussbaum deslocaram o foco para as capacidades efetivas das pessoas.
""", [
 "Aristóteles: justiça distributiva (geométrica) e corretiva (aritmética).",
 "Utilitarismo: maximização do bem-estar.",
 "Rawls: posição original, véu da ignorância e princípio da diferença.",
 "Nozick: teoria da titularidade.",
], [
 "Equidade (epieikeia) corrige a generalidade da lei.",
 "Rawls prioriza a liberdade igual sobre o princípio da diferença.",
 "Capacidades: Sen e Nussbaum.",
]),
T("Teoria Tridimensional e Hermenêutica", """
Miguel Reale formulou a teoria tridimensional do direito: fato, valor e norma não são elementos separados, mas integram-se numa dialética de complementaridade, em que a norma surge da tensão entre fatos sociais e valores. A teoria marcou o Código Civil de 2002, orientado pelos princípios da eticidade, socialidade e operabilidade.

Na hermenêutica, os métodos clássicos de interpretação incluem o gramatical, o lógico-sistemático, o histórico e o teleológico. A LINDB determina que, na aplicação da lei, o juiz atenderá aos fins sociais a que ela se dirige e às exigências do bem comum (art. 5º) e que, na omissão da lei, decidirá de acordo com a analogia, os costumes e os princípios gerais de direito (art. 4º).

A hermenêutica filosófica (Gadamer) e a crítica do decisionismo ressaltam que interpretar é sempre compreender a partir de uma tradição, o que exige do julgador fundamentação que demonstre por que uma leitura é melhor que outra (CF, art. 93, IX).
""", [
 "Reale: fato, valor e norma em dialética de complementaridade.",
 "CC/2002: eticidade, socialidade e operabilidade.",
 "LINDB, art. 4º: analogia, costumes e princípios gerais.",
 "LINDB, art. 5º: fins sociais e bem comum.",
], [
 "A teoria tridimensional opõe-se às visões unidimensionais (normativismo, sociologismo, moralismo).",
 "Integração ≠ interpretação: art. 4º da LINDB trata de lacunas.",
 "Dever constitucional de fundamentação: CF, art. 93, IX.",
], ["LINDB:4","LINDB:5","CF:93"]),
],
}
