# Conteúdo autoral de estudo — Lex Unum. Direito Eleitoral e Direito Financeiro.
# Redação conferida com o texto do acervo (Neon) em 04/12/2026. Pendente de revisão jurídica.
from parte1 import T

DADOS = {
"eleitoral": [
T("Direitos Políticos e Condições de Elegibilidade", """
Os direitos políticos se dividem em ativos (votar) e passivos (ser votado). O alistamento e o voto são obrigatórios para os maiores de 18 anos e facultativos para os analfabetos, os maiores de 70 anos e os maiores de 16 e menores de 18 anos. Não podem se alistar os estrangeiros e, durante o serviço militar obrigatório, os conscritos (CF, art. 14, §§ 1º e 2º).

Para ser votado, o cidadão precisa reunir as condições de elegibilidade do art. 14, § 3º: nacionalidade brasileira, pleno exercício dos direitos políticos, alistamento, domicílio eleitoral na circunscrição, filiação partidária e idade mínima (35 anos para Presidente, Vice e Senador; 30 para Governador e Vice; 21 para Deputados, Prefeito, Vice e juiz de paz; 18 para Vereador). A Lei 9.504/1997 exige domicílio eleitoral e filiação deferida há seis meses (art. 9º) e define quando a idade é aferida: na posse, para cargos do Executivo, e na data-limite do pedido de registro, para Vereador (art. 11, § 2º).

A Constituição veda a cassação de direitos políticos. Perda ou suspensão só ocorrem nas hipóteses do art. 15: cancelamento da naturalização por sentença transitada em julgado, incapacidade civil absoluta, condenação criminal transitada em julgado (enquanto durarem seus efeitos), recusa de cumprir obrigação a todos imposta e improbidade administrativa.
""", [
 "Voto facultativo: analfabetos, maiores de 70, entre 16 e 18 anos (art. 14, § 1º, II).",
 "Inalistáveis: estrangeiros e conscritos; inelegíveis: inalistáveis e analfabetos (art. 14, §§ 2º e 4º).",
 "Idades mínimas: 35, 30, 21 e 18 anos (art. 14, § 3º, VI).",
 "Domicílio e filiação: seis meses antes da eleição (Lei 9.504/1997, art. 9º).",
 "Cassação é vedada; perda ou suspensão só no art. 15.",
], [
 "O analfabeto vota, mas não pode ser votado.",
 "Idade: na posse para o Executivo; na data-limite do registro para Vereador (redação da Lei 15.230/2025).",
 "Condenação criminal suspende os direitos políticos só após o trânsito em julgado.",
], ["CF:14","CF:15","L9504:9","L9504:11"]),
T("Inelegibilidades", """
Inelegibilidade é o impedimento ao direito de ser votado. Há inelegibilidades constitucionais (art. 14, §§ 4º a 7º) e infraconstitucionais, que só podem ser criadas por lei complementar para proteger a probidade, a moralidade e a normalidade das eleições (art. 14, § 9º) — hoje, a LC 64/1990, alterada pela Lei da Ficha Limpa (LC 135/2010).

Entre as constitucionais estão a dos inalistáveis e analfabetos, o limite de uma única reeleição para os chefes do Executivo (§ 5º), a exigência de renúncia até seis meses antes para que Presidente, Governadores e Prefeitos concorram a outros cargos (§ 6º) e a inelegibilidade reflexa: cônjuge e parentes até o segundo grau do chefe do Executivo são inelegíveis no território de jurisdição do titular, salvo se já titulares de mandato e candidatos à reeleição (§ 7º). Pela Súmula Vinculante 18, o divórcio no curso do mandato não afasta essa inelegibilidade.

Na LC 64/1990, destacam-se as hipóteses de condenação por órgão colegiado ou com trânsito em julgado (art. 1º, I, e e j) e a de rejeição de contas por irregularidade insanável que configure ato doloso de improbidade, por decisão irrecorrível do órgão competente, que gera inelegibilidade para as eleições dos 8 anos seguintes à decisão (art. 1º, I, g).
""", [
 "Inelegibilidades infraconstitucionais só por lei complementar (art. 14, § 9º).",
 "Reeleição: um único período subsequente (art. 14, § 5º).",
 "Desincompatibilização para outros cargos: renúncia até seis meses antes (art. 14, § 6º).",
 "Inelegibilidade reflexa: cônjuge e parentes até o 2º grau, no território do titular (art. 14, § 7º).",
 "Rejeição de contas com ato doloso de improbidade: 8 anos a contar da decisão (LC 64/1990, art. 1º, I, g).",
], [
 "Súmula Vinculante 18: dissolução do vínculo conjugal no curso do mandato não afasta a inelegibilidade reflexa.",
 "A ressalva do § 7º protege só quem já é titular de mandato e disputa a reeleição.",
 "As alíneas da LC 64/1990 foram alteradas recentemente (LC 219/2025): confira a redação vigente no Vade Mecum.",
], ["CF:14","LC64:1"], ["SV-18"]),
T("Partidos Políticos, Convenções e Registro", """
É livre a criação, fusão, incorporação e extinção de partidos, que devem ter caráter nacional, não receber recursos de entidade ou governo estrangeiros e prestar contas à Justiça Eleitoral (CF, art. 17). Os partidos têm autonomia para definir sua estrutura interna e podem formar coligações nas eleições majoritárias, vedada a celebração nas proporcionais (art. 17, § 1º, com a EC 97/2017).

Deputados e Vereadores que se desligarem do partido pelo qual foram eleitos perdem o mandato, salvo anuência do partido ou justa causa prevista em lei (art. 17, § 6º). A Lei 9.096/1995 (art. 22-A) lista as justas causas: mudança substancial ou desvio reiterado do programa partidário, grave discriminação política pessoal e a mudança na "janela" de 30 dias que antecede o prazo de filiação exigido para concorrer, ao término do mandato.

O calendário da Lei 9.504/1997 é cobrado com frequência: convenções de 20 de julho a 5 de agosto (art. 8º); pedido de registro até as 19h de 15 de agosto (art. 11); cada partido registra até 100% das vagas mais 1 nas eleições proporcionais, preenchendo no mínimo 30% e no máximo 70% para candidaturas de cada sexo (art. 10). O registro pode ser impugnado em 5 dias da publicação do pedido por candidato, partido, coligação ou Ministério Público (LC 64/1990, art. 3º).
""", [
 "Coligação só nas majoritárias (CF, art. 17, § 1º).",
 "Infidelidade partidária: perda do mandato de Deputados e Vereadores, salvo anuência ou justa causa (CF, art. 17, § 6º; Lei 9.096/1995, art. 22-A).",
 "Convenções: 20/7 a 5/8; registro: até 19h de 15/8 (Lei 9.504/1997, arts. 8º e 11).",
 "Cota de gênero: 30% a 70% de cada sexo (art. 10, § 3º).",
 "Impugnação de registro: 5 dias da publicação do pedido (LC 64/1990, art. 3º).",
], [
 "A 'janela' de 30 dias é ao término do mandato, antes do prazo de filiação para concorrer.",
 "Não pode impugnar registro o membro do MP que, nos 4 anos anteriores, tenha exercido atividade político-partidária (LC 64/1990, art. 3º, § 2º).",
 "A EC 117/2022 exige que ao menos 5% do fundo partidário vá para promover a participação política das mulheres (art. 17, § 7º).",
], ["CF:17","L9096:22-A","L9504:8","L9504:10","L9504:11","LC64:3"]),
T("Propaganda, Ilícitos Eleitorais e Ações", """
A propaganda eleitoral só é permitida após 15 de agosto do ano da eleição (Lei 9.504/1997, art. 36). Antes disso, admite-se a pré-campanha: não configuram propaganda antecipada, desde que não haja pedido explícito de voto, a menção à pretensa candidatura, a exaltação de qualidades pessoais e atos como entrevistas e debates, com tratamento isonômico pelas emissoras (art. 36-A). São vedados o outdoor, inclusive eletrônico (art. 39, § 8º), o showmício (art. 39, § 7º) e a propaganda paga no rádio e na televisão, que se restringe ao horário gratuito (art. 44).

Os ilícitos mais cobrados são a captação ilícita de sufrágio — doar, oferecer ou prometer vantagem ao eleitor para obter o voto, do registro ao dia da eleição, punida com multa e cassação do registro ou diploma, dispensado o pedido explícito de votos (art. 41-A) — e as condutas vedadas aos agentes públicos, como as transferências voluntárias nos três meses anteriores ao pleito, com as ressalvas legais (art. 73, VI, a).

Os instrumentos processuais variam conforme o ilícito: a AIJE (LC 64/1990, art. 22) apura abuso de poder econômico, político ou dos meios de comunicação e leva a 8 anos de inelegibilidade e cassação do registro ou diploma, considerada a gravidade das circunstâncias, e não a potencialidade de alterar o resultado; a representação do art. 30-A trata de arrecadação e gastos ilícitos, em 15 dias da diplomação; a AIME (CF, art. 14, §§ 10 e 11) é proposta em 15 dias da diplomação, com provas de abuso do poder econômico, corrupção ou fraude, e tramita em segredo de justiça. Os recursos eleitorais não têm efeito suspensivo e, em regra, o prazo é de três dias (Código Eleitoral, arts. 257 e 258).
""", [
 "Propaganda: a partir de 16 de agosto (art. 36); pré-campanha sem pedido explícito de voto (art. 36-A).",
 "Vedados: outdoor, showmício e propaganda paga no rádio e TV (arts. 39, §§ 7º e 8º, e 44).",
 "Captação ilícita de sufrágio: multa e cassação; basta o dolo (art. 41-A, § 1º).",
 "AIJE: abuso de poder; 8 anos de inelegibilidade e cassação (LC 64/1990, art. 22, XIV).",
 "AIME e representação do art. 30-A: 15 dias da diplomação.",
 "Recursos eleitorais: sem efeito suspensivo; prazo geral de 3 dias (CE, arts. 257 e 258).",
], [
 "Na AIJE, vale a gravidade das circunstâncias, não a potencialidade de alterar o resultado (art. 22, XVI).",
 "O recurso ordinário contra decisão que casse registro, afaste o titular ou leve à perda do mandato tem efeito suspensivo (CE, art. 257, § 2º).",
 "Anterioridade eleitoral: a lei que altera o processo eleitoral vige na publicação, mas não se aplica à eleição que ocorra em até um ano (CF, art. 16).",
], ["L9504:36","L9504:36-A","L9504:39","L9504:41-A","L9504:44","L9504:73","L9504:30-A","LC64:22","CF:14","CF:16","CE:257","CE:258"]),
],
"financeiro": [
T("Orçamento Público: Leis e Princípios", """
O sistema orçamentário da Constituição é formado por três leis de iniciativa do Poder Executivo (art. 165): o plano plurianual (PPA), que fixa de forma regionalizada as diretrizes, objetivos e metas para as despesas de capital e os programas de duração continuada; a lei de diretrizes orçamentárias (LDO), que traz metas e prioridades, orienta a elaboração da lei orçamentária e dispõe sobre as alterações na legislação tributária; e a lei orçamentária anual (LOA), que compreende o orçamento fiscal, o de investimento das empresas estatais e o da seguridade social (art. 165, § 5º).

Entre os princípios orçamentários, a Lei 4.320/1964 consagra a unidade, a universalidade e a anualidade (art. 2º). A Constituição acrescenta a exclusividade: a LOA não conterá dispositivo estranho à previsão da receita e à fixação da despesa, ressalvadas a autorização para créditos suplementares e para operações de crédito, inclusive por antecipação de receita (art. 165, § 8º). E a não afetação: é vedada a vinculação de receita de impostos a órgão, fundo ou despesa, salvo as exceções constitucionais, como a repartição de receitas e os mínimos de saúde e educação (art. 167, IV).

As emendas parlamentares ao projeto da LOA precisam ser compatíveis com o PPA e a LDO e indicar os recursos, admitidos apenas os de anulação de despesa, excluídas as dotações para pessoal, o serviço da dívida e as transferências tributárias constitucionais (art. 166, § 3º). Os recursos dos Poderes Legislativo e Judiciário, do Ministério Público e da Defensoria são entregues em duodécimos até o dia 20 de cada mês (art. 168).
""", [
 "PPA, LDO e LOA: iniciativa do Executivo (CF, art. 165).",
 "LOA: orçamentos fiscal, de investimento das estatais e da seguridade (art. 165, § 5º).",
 "Exclusividade: exceções de créditos suplementares e operações de crédito, inclusive ARO (art. 165, § 8º).",
 "Não afetação da receita de impostos (art. 167, IV).",
 "Emendas: recursos só de anulação de despesa, com exclusões (art. 166, § 3º).",
 "Duodécimos até o dia 20 (art. 168).",
], [
 "Não confunda exclusividade (conteúdo da LOA) com universalidade (todas as receitas e despesas).",
 "A vedação de vinculação é da receita de impostos, não de taxas ou contribuições.",
], ["CF:165","CF:166","CF:167","CF:168","L4320:2"]),
T("Receita e Despesa Pública", """
A Lei 4.320/1964 classifica as receitas em correntes (tributária, de contribuições, patrimonial, agropecuária, industrial, de serviços e transferências correntes) e de capital (art. 11), e as despesas em correntes (custeio e transferências correntes) e de capital (investimentos, inversões financeiras e transferências de capital) (art. 12). O exercício financeiro coincide com o ano civil (art. 34) e a ele pertencem as receitas nele arrecadadas e as despesas nele legalmente empenhadas (art. 35) — o chamado regime misto.

A despesa percorre estágios. O empenho é o ato da autoridade competente que cria para o Estado obrigação de pagamento, pendente ou não de condição (art. 58), e nenhuma despesa pode ser realizada sem prévio empenho (art. 60), admitidos o empenho por estimativa e o global. A liquidação é a verificação do direito adquirido pelo credor com base nos documentos comprobatórios (art. 63). A ordem de pagamento é o despacho que determina o pagamento (art. 64), feito por tesouraria ou bancos credenciados (art. 65).

As despesas empenhadas e não pagas até 31 de dezembro são inscritas em restos a pagar, processados (já liquidados) ou não processados (art. 36). Os pagamentos devidos pelas Fazendas Públicas por sentença judicial seguem a ordem cronológica dos precatórios, com preferência para os débitos alimentícios e sem precatório para as obrigações de pequeno valor (CF, art. 100).
""", [
 "Receitas e despesas: correntes e de capital (Lei 4.320/1964, arts. 11 e 12).",
 "Exercício = ano civil; regime misto (arts. 34 e 35).",
 "Estágios: empenho, liquidação e pagamento (arts. 58, 63 e 64).",
 "Vedada despesa sem prévio empenho (art. 60).",
 "Restos a pagar: processados e não processados (art. 36).",
 "Precatórios: ordem cronológica; RPV dispensa precatório (CF, art. 100, § 3º).",
], [
 "Empenho cria a obrigação; liquidação verifica o direito do credor.",
 "Receita tributária é receita corrente; operação de crédito é receita de capital.",
], ["L4320:11","L4320:12","L4320:34","L4320:35","L4320:36","L4320:58","L4320:60","L4320:63","L4320:64","CF:100"]),
T("Créditos Adicionais e Vedações Orçamentárias", """
Créditos adicionais são autorizações de despesa não computadas ou insuficientemente dotadas na lei orçamentária. A Lei 4.320/1964 (art. 41) os divide em suplementares (reforço de dotação existente), especiais (despesas sem dotação específica) e extraordinários (despesas urgentes e imprevistas, como guerra, comoção intestina ou calamidade pública). Os suplementares e especiais são autorizados por lei e abertos por decreto do Executivo (art. 42); os extraordinários são abertos por decreto, com imediato conhecimento ao Legislativo (art. 44) — na União, por medida provisória, pois a Constituição exige despesas imprevisíveis e urgentes e remete ao art. 62 (art. 167, § 3º).

O art. 167 da Constituição reúne as principais vedações orçamentárias. A mais conhecida é a "regra de ouro": é vedada a realização de operações de crédito que excedam o montante das despesas de capital, ressalvadas as autorizadas por créditos suplementares ou especiais com finalidade precisa, aprovados pelo Legislativo por maioria absoluta (art. 167, III). Também é vedada a vinculação de receita de impostos (art. 167, IV).

No plano da gestão de caixa, o banco central não pode conceder empréstimos ao Tesouro nem a entidades que não sejam instituições financeiras (art. 164, § 1º). As disponibilidades de caixa da União ficam no banco central; as dos demais entes, em instituições financeiras oficiais (art. 164, § 3º).
""", [
 "Suplementar: reforço; especial: sem dotação; extraordinário: urgente e imprevisto (Lei 4.320/1964, art. 41).",
 "Suplementares e especiais: autorização legal + decreto (art. 42).",
 "Extraordinário na União: medida provisória (CF, art. 167, § 3º, c/c art. 62).",
 "Regra de ouro: operações de crédito ≤ despesas de capital (CF, art. 167, III).",
 "Banco central não empresta ao Tesouro (art. 164, § 1º).",
], [
 "A ressalva da regra de ouro exige crédito com finalidade precisa aprovado por maioria absoluta.",
 "Caixa da União no banco central; dos demais entes, em instituições financeiras oficiais.",
], ["L4320:41","L4320:42","L4320:44","CF:167","CF:164"]),
T("Lei de Responsabilidade Fiscal", """
A LC 101/2000 (LRF) estabelece normas de finanças públicas voltadas à responsabilidade na gestão fiscal, que pressupõe ação planejada e transparente, prevenção de riscos e correção de desvios que afetem o equilíbrio das contas (art. 1º, § 1º). Se, ao final de um bimestre, a receita não comportar as metas fiscais, os Poderes e o Ministério Público devem limitar empenho e movimentação financeira nos 30 dias seguintes (art. 9º).

Na despesa com pessoal, os limites globais são de 50% da receita corrente líquida para a União e 60% para Estados e Municípios (art. 19), repartidos entre os Poderes — nos Municípios, 6% para o Legislativo e 54% para o Executivo (art. 20, III). A verificação é quadrimestral; acima de 95% do limite (limite prudencial) ficam vedados, entre outros, aumentos e reajustes, salvo as exceções legais (art. 22). Se o limite for ultrapassado, o excesso deve ser eliminado nos dois quadrimestres seguintes, sendo pelo menos um terço no primeiro (art. 23).

A LRF também disciplina a renúncia de receita, que exige estimativa de impacto no exercício e nos dois seguintes (art. 14), e a despesa obrigatória de caráter continuado, derivada de lei, MP ou ato normativo que obrigue o ente por mais de dois exercícios (art. 17). Proíbe operações de crédito entre entes da Federação, salvo exceções (art. 35), regula a antecipação de receita orçamentária — só a partir do 10º dia do exercício, liquidada até 10 de dezembro e proibida no último ano de mandato (art. 38) — e veda ao titular de Poder, nos dois últimos quadrimestres do mandato, contrair obrigação que não possa ser cumprida dentro dele sem disponibilidade de caixa (art. 42).
""", [
 "Gestão fiscal planejada e transparente (art. 1º, § 1º).",
 "Limitação de empenho ao fim do bimestre, em 30 dias (art. 9º).",
 "Pessoal: União 50%, Estados 60%, Municípios 60% da RCL (art. 19); Município: 6% Legislativo e 54% Executivo (art. 20).",
 "Limite prudencial de 95% (art. 22); excesso eliminado em 2 quadrimestres, 1/3 no primeiro (art. 23).",
 "ARO: do 10º dia do exercício até 10 de dezembro; vedada no último ano de mandato (art. 38).",
 "Último ano de mandato: vedação do art. 42 nos dois últimos quadrimestres.",
], [
 "Despesa obrigatória de caráter continuado: mais de dois exercícios (art. 17).",
 "Operação de crédito entre entes é vedada, inclusive por novação ou refinanciamento (art. 35).",
 "O art. 14 (renúncia de receita) foi alterado pela LC 224/2025: confira a redação vigente.",
], ["LRF:1","LRF:9","LRF:14","LRF:17","LRF:19","LRF:20","LRF:22","LRF:23","LRF:35","LRF:38","LRF:42"]),
],
}
