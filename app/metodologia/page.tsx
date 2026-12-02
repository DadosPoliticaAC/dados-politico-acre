"use client";

import Link from "next/link";

const principles = [
  {
    title: "Fontes e rastreabilidade",
    body: "Cada informação publicada deve indicar o órgão responsável, o documento ou página de origem e, quando aplicável, a data da última conferência. Um link cadastrado não significa que o conteúdo já foi conferido."
  },
  {
    title: "Status dos mandatos",
    body: "Mandatos em exercício, encerrados, interrompidos e eleitos para posse futura são apresentados separadamente. A ausência de cadastro não significa que o cargo esteja vago."
  },
  {
    title: "Ranking institucional",
    body: "A classificação disponível considera a quantidade de ações institucionais vinculadas ao mandato que tenham sido conferidas documentalmente. Registros pendentes não entram na contagem."
  },
  {
    title: "Avaliação popular",
    body: "A avaliação popular é opinião dos usuários e não constitui indicador oficial de desempenho. A média pública só é exibida quando houver pelo menos cinco avaliações, sem divulgar a identidade dos participantes."
  },
  {
    title: "Remuneração, equipe e despesas do mandato",
    body: "Os dados são organizados por político e mandato. A ficha individual pode exibir subsídio/remuneração bruta e líquida, verbas indenizatórias, equipe de gabinete com nome, cargo e remuneração quando esses dados estiverem publicados oficialmente, quantitativos de comissionados e custo mensal, além de despesas individualizadas do gabinete. Cada registro deve informar competência, órgão, documento, URL e situação de conferência. Somente dados funcionais já divulgados oficialmente serão reproduzidos; dados ausentes não são tratados como zero e despesas gerais do órgão não são atribuídas ao parlamentar sem vínculo documental."
  },
  {
    title: "Correções e atualização",
    body: "Informações podem ser corrigidas quando houver documentação idônea. O registro deve preservar a indicação de fonte e a situação de conferência, evitando alterações sem justificativa."
  }
];

const sources = [
  {
    title: "Governo do Estado do Acre — remuneração mensal de servidores",
    detail: "Portal oficial do Poder Executivo estadual, sistema Turmalina. Permite filtrar por período, órgão, situação e tipo de contrato e exportar CSV/JSON. A página indicava atualização em 28/11/2026. A consulta nominal não é replicada; a coleta prioriza quantitativos e valores agregados. O portal não abrange automaticamente os demais Poderes.",
    url: "https://transparencia.ac.gov.br/servidores"
  },
  {
    title: "Governo do Estado do Acre — tabelas salariais",
    detail: "Estrutura remuneratória do Poder Executivo estadual para o exercício de 2026, incluindo cargos em comissão e carreiras.",
    url: "https://transparencia.ac.gov.br/conteudo/tabelas-salariais-do-poder-executivo"
  },
  {
    title: "Governo do Estado do Acre — despesas e execução orçamentária",
    detail: "Consulta de empenhos com filtros por exercício, órgão, fornecedor, elemento de despesa, fonte, valores empenhados, liquidados e pagos; disponibiliza exportação CSV e JSON. Escopo: Poder Executivo estadual.",
    url: "https://transparencia.ac.gov.br/despesas"
  },
  {
    title: "Governo do Estado do Acre — contratos",
    detail: "Consulta oficial de contratos de bens e serviços do Poder Executivo estadual. A fonte está catalogada para importação e conferência; os valores contratuais devem ser separados de empenhos, liquidações e pagamentos.",
    url: "https://transparencia.ac.gov.br/contratos"
  },
  {
    title: "Governo do Estado do Acre — licitações",
    detail: "Consulta oficial de licitações e processos de contratação do Poder Executivo estadual. Fonte catalogada; registros ainda dependem de importação e validação.",
    url: "https://transparencia.ac.gov.br/licitacoes"
  },
  {
    title: "Governo do Estado do Acre — obras públicas",
    detail: "Consulta de obras e projetos do Poder Executivo estadual. Fonte catalogada; execução física e financeira deve ser conferida em documentos específicos.",
    url: "https://transparencia.ac.gov.br/conteudo/obras"
  },
  {
    title: "ALEAC — gestão de pessoas",
    detail: "Relação de servidores com exportação CSV/Excel, remuneração, padrão remuneratório e terceirizados. As páginas indicavam revisões entre 01/11 e 01/12/2026.",
    url: "https://app.al.ac.leg.br/gestao-pessoas/servidores"
  },
  {
    title: "ALEAC — empenhos",
    detail: "Consulta oficial de empenhos com exportação em CSV, Excel e PDF.",
    url: "https://app.al.ac.leg.br/financas/despesas/empenhos"
  },
  {
    title: "ALEAC — despesas por classificação",
    detail: "Consulta de despesas por classificação orçamentária, com exportação em formatos abertos.",
    url: "https://app.al.ac.leg.br/financas/despesas/despesas-por-classificacao"
  },
  {
    title: "ALEAC — despesas por favorecido",
    detail: "Consulta de valores totalizados por favorecido, com período e exportação. A plataforma não replica documentos pessoais dos favorecidos.",
    url: "https://app.al.ac.leg.br/financas/despesas/despesas-por-favorecido"
  },
  {
    title: "ALEAC — ordem cronológica de pagamentos",
    detail: "Consulta dos pagamentos em ordem cronológica, com filtros por ano e categoria contratual.",
    url: "https://app.al.ac.leg.br/financas/despesas/ordem-cronologica-de-pagamentos"
  },
  {
    title: "ALEAC — remuneração dos servidores",
    detail: "Consulta oficial de remuneração mediante busca individual no portal. Os dados pessoais e fichas individuais não são replicados no Banco de Dados Políticos AC.",
    url: "https://app.al.ac.leg.br/gestao-pessoas/remuneracao-servidores"
  },
  {
    title: "ALEAC — documentação de dados abertos",
    detail: "API pública documentada com GET /funcionario, /terceirizado, /despesa, /estagiario, /gestor-fiscal-contrato, /obra, /receita e /acordos-e-convenios. A documentação foi catalogada; os registros nominais não são copiados para esta plataforma. A coleta prioriza totais agregados e valores oficiais.",
    url: "https://app.al.ac.leg.br/dados-abertos"
  },
  {
    title: "ALEAC — Lei Estadual nº 4.820/2026 (PCCR e cargos em comissão)",
    detail: "Institui o novo PCCR da ALEAC. O Anexo I prevê 280 vagas no quadro efetivo; o Anexo II discrimina 61 cargos atuais no quadro em extinção; o Anexo III define vencimentos básicos das carreiras e do quadro em extinção; o Anexo IV define valores das simbologias CNE, DAS, SP e FG. Os quantitativos ocupados e a folha efetivamente paga não são presumidos a partir da lei.",
    url: "https://app.al.ac.leg.br/legisla-e/legislacao/visualizar/9829"
  },
  {
    title: "ALEAC — Relatório de Gestão Fiscal, despesa com pessoal",
    detail: "Demonstrativo oficial do 1º quadrimestre de 2026, com despesa bruta, despesa líquida, DTP, pessoal ativo, inativos, RCL ajustada e limites fiscais dos últimos 12 meses, encerrados em 30/04/2026.",
    url: "https://app.al.ac.leg.br/relatorios/54/download"
  },
  {
    title: "ALEAC — Relatório de Gestão Fiscal do 3º quadrimestre de 2025",
    detail: "Demonstrativo oficial do exercício de 2025, com limites fiscais e DTP de 1,71% da RCL ajustada no quadro-resumo. Há divergência entre o total da despesa líquida e o quadro-resumo; por isso, o registro monetário de DTP permanece pendente de conferência manual.",
    url: "https://app.al.ac.leg.br/relatorios/51/download"
  },
  {
    title: "ALEAC — Relatório de Gestão Fiscal do 1º quadrimestre de 2024 (série histórica)",
    detail: "Demonstrativo histórico preservado para consulta e comparação, sem substituir os relatórios mais recentes.",
    url: "https://app.al.ac.leg.br/relatorios/28/download"
  },
  {
    title: "Prefeitura de Rio Branco — Pessoal, folha e funções gratificadas",
    detail: "Consulta oficial com filtros por exercício, mês, tipo de folha, modalidade de provimento, administração pública, lotação e cargo. Disponibiliza CSV, JSON e ODS, com limite de 15.000 registros por exportação. Na consulta realizada, o portal indicava 91.254 registros totais em 25/09/2026; esse número representa linhas de folha, não pessoas únicas ou cargos ocupados. A plataforma deve usar apenas agregações por órgão, cargo, vínculo e competência, sem replicar nomes ou dados individualizados de servidores.",
    url: "https://transparencia.riobranco.ac.gov.br/portal-transparencia/servidor/"
  },
  {
    title: "Rio Branco — RGF do 2º quadrimestre de 2025, Anexo 6",
    detail: "O demonstrativo simplificado do RGF do Poder Executivo informa DTP de R$ 808.631.025,60 no período móvel de 12 meses encerrado em 31/08/2025, equivalente a 49,94% da RCL ajustada. O limite máximo era R$ 874.365.185,02 (54%), o prudencial R$ 830.646.925,77 (51,30%) e o de alerta R$ 786.928.666,52 (48,60%). A DTP superava o limite de alerta, mas permanecia abaixo do prudencial e do máximo. Não é folha de um único mês; os limites não são despesas realizadas.",
    url: "https://portalcgm.riobranco.ac.gov.br/portal/wp-content/uploads/2010/05/LRF-SICONFI-RGF-2%C2%BAQUADRIMESTRE-2025.pdf"
  },
  {
    title: "Rio Branco — índice oficial dos Relatórios de Gestão Fiscal",
    detail: "Página da Controladoria-Geral que lista os RGF do 1º e 2º quadrimestres de 2026, o relatório consolidado de 2025 e exercícios anteriores. Os valores exatos dos anexos de 2026 ainda aguardam extração e conferência direta.",
    url: "https://portalcgm.riobranco.ac.gov.br/portal/responsabilidade-fiscal/relatorio-de-gestao-fiscal/"
  },
  {
    title: "Rio Branco — série histórica da DTP em 2015–2026 (SICONFI, valores aproximados)",
    detail: "Série histórica secundária que reproduz dados do SICONFI/RGF Anexo 01 para 35 períodos quadrimestrais entre 2015 e 2026. Os valores monetários são em geral arredondados a R$ 0,1 milhão e permanecem pendentes de conferência direta dos demonstrativos oficiais, exceto o 2º quadrimestre de 2025, conferido no RGF oficial. Em 2026: R$ 852,0 milhões e 48,72% da RCL no 1º quadrimestre; R$ 898,9 milhões e 49,70% no 2º. Não representa folha de um único mês nem valores exatos.",
    url: "https://dailyjournal.news/contas-estaduais/ac"
  },
  {
    title: "Rio Branco — legislação de pessoal e PCCRs municipais",
    detail: "Portal oficial da Controladoria-Geral que reúne a legislação dos quadros de pessoal da Administração Direta, Educação, Saúde, SAERB e outros órgãos. A LC nº 290/2024 e alterações complementam o PCCR da Administração Direta. Os quantitativos legais e valores de cada carreira ainda dependem de extração por anexo e vigência.",
    url: "https://portalcgm.riobranco.ac.gov.br/portal/servidores/legislacao/"
  },
  {
    title: "Rio Branco — tabela oficial de vencimentos",
    detail: "Repositório oficial das tabelas de vencimentos dos PCCRs municipais, incluindo Administração Direta, Educação, Saúde, SAERB e outros quadros. Os valores legais precisam ser vinculados à carreira, grupo, referência e vigência; não equivalem à folha paga.",
    url: "https://portalcgm.riobranco.ac.gov.br/portal/servidores/tabela-de-vencimentos/"
  },
  {
    title: "Rio Branco — Decreto nº 1.582/2024, exoneração geral",
    detail: "O portal oficial relaciona decreto que determinou, com efeitos em 31/12/2024, a exoneração de Secretários e equiparados, Secretários Adjuntos e ocupantes de cargos comissionados da Administração Direta e Indireta, além de revogar funções gratificadas. O ato não informa o quantitativo atingido nem a economia; não é tratado como número de pessoas ou redução financeira comprovada.",
    url: "https://portalcgm.riobranco.ac.gov.br/portal/servidores/legislacao/"
  },
  {
    title: "Rio Branco — Lei Complementar nº 359/2026, dedicação exclusiva de contador",
    detail: "Lei municipal que prevê gratificação mensal de R$ 5.000,00 para contador que opte por jornada de 40 horas em dedicação exclusiva, vedado o exercício de outras atividades profissionais. É regra remuneratória específica, não cargo comissionado nem prova de que haja ocupante recebendo a gratificação.",
    url: "https://portalcgm.riobranco.ac.gov.br/portal/wp-content/uploads/2015/05/Lei-Complementar-n%C2%BA-359-2026-Altera-a-Lei-Complementar-36-2017-Gratifica%C3%A7%C3%A3o-Dedicacao-Exclusiva-Contador.pdf"
  },
  {
    title: "Prefeitura de Rio Branco — Execução orçamentária e despesas",
    detail: "Consulta de execução orçamentária com valores orçados, atualizados, empenhados, liquidados e pagos, além de exportação em formatos abertos.",
    url: "https://transparencia.riobranco.ac.gov.br/portal-transparencia/despesa/"
  },
  {
    title: "Prefeitura de Rio Branco — Gestores e fiscais de contratos",
    detail: "Planilha consolidada de gestores e fiscais de contratos administrativos de 2024 a 2026, atualizada em 29/05/2026.",
    url: "https://portalcgm.riobranco.ac.gov.br/portal/licitacoes-e-contratos/gestores-e-fiscais-de-contratos/"
  },
  {
    title: "Prefeitura de Cruzeiro do Sul — Dados Abertos e API",
    detail: "O município declara disponibilizar em API JSON as consultas do portal de transparência, sem restrições, além de documentação técnica e opção de exportação dos dados.",
    url: "https://www.cruzeirodosul.ac.gov.br/paginas/dados-abertos"
  },
  {
    title: "Prefeitura de Cruzeiro do Sul — Despesas com pessoal",
    detail: "Consulta específica de despesas com pessoal, vinculada ao portal oficial de transparência municipal.",
    url: "https://www.cruzeirodosul.ac.gov.br/paginas/despesas-com-pessoal"
  },
  {
    title: "Prefeitura de Cruzeiro do Sul — Portal do Servidor",
    detail: "Atalhos oficiais para contracheque, calendário de pagamentos, PCCR por carreira, estatuto, afastamentos e informações de diárias, pessoal e folha. O cadastro nominal de servidores não é replicado pela plataforma.",
    url: "https://www.cruzeirodosul.ac.gov.br/paginas/portal-do-servidor"
  },
  {
    title: "Prefeitura de Cruzeiro do Sul — Licitações, contratos e fiscais",
    detail: "Página oficial que reúne editais, processos licitatórios, extratos e contratos integrais, atas de registro de preços, termos aditivos, adjudicação, homologação e acesso ao LICON. A fonte está catalogada; contratos ainda precisam ser importados e conferidos individualmente.",
    url: "https://www.cruzeirodosul.ac.gov.br/paginas/licita%C3%A7%C3%B5es"
  },
  {
    title: "Cruzeiro do Sul — Contrato Administrativo nº 309/2026, sistema de abastecimento de água",
    detail: "Contrato para execução da obra do Sistema de Abastecimento de Água no Ramal da Mariana I, com valor publicado de R$ 571.890,00, vigência de 12 meses e recursos de convênio. Registro inserido na fiscalização com fonte oficial conferida; valor contratado não representa pagamento ou execução financeira.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-de-contrato-administrativo-n%C2%BA3092026-execu%C3%A7%C3%A3o-da-obra-sistema-de-abastecimento-de-%C3%A1gua-ramal-da-mariana-i"
  },
  {
    title: "Cruzeiro do Sul — Contrato Administrativo nº 347/2026, serviços de reprografia",
    detail: "Contrato de serviços de impressão, cópias, encadernação, carimbos, cópias de chaves e recarga de toner para as secretarias municipais, com valor global publicado de R$ 449.099,94 e vigência de 12 meses. Registro inserido na fiscalização com fonte oficial conferida; valor contratado não representa pagamento realizado.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-de-contrato-administrativo-n%C2%BA3472026-presta%C3%A7%C3%A3o-de-servi%C3%A7os-de-reprografia"
  },
  {
    title: "Cruzeiro do Sul — Contrato nº 262/2026, serviços de transparência pública e e-SIC",
    detail: "Contrato de assessoria técnica em transparência pública, e-SIC, ouvidoria e solução tecnológica integrada, com valor global publicado de R$ 84.000,00. Registro conferido contra a publicação oficial; valor contratado não equivale a pagamento realizado.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n%C2%BA-262%2F2026---decorp-ltda---in-n%C2%BA-006%2F2026"
  },
  {
    title: "Cruzeiro do Sul — Contrato nº 263/2026, construção da Escola Nise Varela",
    detail: "Obra de construção da Escola de Ensino Fundamental Nise Varela, com valor publicado de R$ 1.728.848,00 e vigência de 12 meses. O registro contratual foi conferido; o valor não comprova medição, execução física ou pagamento.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-de-contrato-n%C2%BA263%2F2026---c.-m.-melo-ltda---ce-n%C2%BA002%2F2026"
  },
  {
    title: "Cruzeiro do Sul — Contrato nº 308/2026, manutenção de climatização da Saúde",
    detail: "Credenciamento para manutenção preventiva e corretiva, instalação, desinstalação e fornecimento de peças para equipamentos de climatização e refrigeração das unidades da Secretaria Municipal de Saúde. Valor publicado de R$ 340.070,00; vigência de 12 meses.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-de-contrato-n%C2%BA3082026-credenciamento-de-empresa-especializada-na-presta%C3%A7%C3%A3o-de-manuten%C3%A7%C3%A3o-e-suporte-em-sistemas-de-climatiza%C3%A7%C3%A3o-e-refrigera%C3%A7%C3%A3o"
  },
  {
    title: "Cruzeiro do Sul — Contrato nº 586/2026, manutenção da frota da Saúde",
    detail: "Credenciamento para manutenção preventiva e corretiva de veículos terrestres, embarcações e motores de popa da Secretaria Municipal de Saúde, com fornecimento de peças. Valor publicado de R$ 351.619,60; vigência de dois meses a partir da assinatura de 27/11/2026.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n%C2%BA5862026-super-centro-automotivo-ltda-credenciamento-n%C2%BA0042026-doeac-n%C2%BA14405"
  },
  {
    title: "Cruzeiro do Sul — 1º Termo Aditivo ao Contrato nº 149/2026, aquisição de madeiras",
    detail: "O termo aditivo registra acréscimo de R$ 123.236,00, equivalente a 24,70% do valor original de R$ 498.954,00, elevando o valor global atualizado para R$ 622.190,00. O dado foi importado como valor atualizado do contrato, não como pagamento realizado.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-do-1%C2%BA-termo-aditivo-contrato-n%C2%BA1492026-pe-srp-n%C2%BA0282025-1-acr%C3%A9scimo-quantitativo-de-madeiras-diversas-doeac-n%C2%BA14363"
  },
  {
    title: "Cruzeiro do Sul — Contrato nº 420/2026, plataforma de acompanhamento fiscal",
    detail: "Licenciamento de plataforma para centralização de dados contábeis e geração de relatórios e indicadores fiscais. Valor global publicado de R$ 65.000,00, sendo R$ 60.000,00 pelo licenciamento por 12 meses e R$ 5.000,00 pela implantação. Valor contratual não equivale a pagamento realizado.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n%C2%BA4202026-falcon-tech-ltda-dl-n%C2%BA0062026-doeac-n%C2%BA14363"
  },
  {
    title: "Cruzeiro do Sul — Contrato nº 425/2026, aquisição de veículos administrativos",
    detail: "Aquisição de dois veículos Volkswagen Polo Sense, com valor global publicado de R$ 221.174,00, prazo de entrega de até 60 dias após ordem de entrega e vigência de 12 meses. Valor contratual não equivale a pagamento realizado.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n%C2%BA4252026-recol-ve%C3%ADculos-ltda-pe-n%C2%BA0252026-doeac-n%C2%BA14377"
  },
  {
    title: "Cruzeiro do Sul — Contrato nº 557/2026, fornecimento de gêneros alimentícios",
    detail: "Fornecimento parcelado de gêneros alimentícios à Secretaria Municipal de Educação, Esporte e Lazer, por adesão à ata de registro de preços originária da Prefeitura de Rodrigues Alves. Valor global publicado de R$ 434.985,00; vigência de 23/11/2026 a 23/11/2027. Valor contratual não equivale a pagamento realizado.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n%C2%BA5572026-a.-o.-santos-ltda-pp-srp-n%C2%BA0082026-doeac-n%C2%BA14440"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 091/2026 — nomeação CAS 5",
    detail: "Nomeação de um ocupante para cargo comissionado CAS 5 na Casa Civil, com efeitos em 02/02/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA091%2F2026%2C-de-25-de-fevereiro-de-2026"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 073/2026 — exoneração a pedido",
    detail: "Exoneração a pedido de um ocupante de cargo comissionado, com efeitos retroativos a 02/02/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA073%2F2026%2C-de-25-de-fevereiro-de-2026"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 094/2026 — exoneração CAS 1",
    detail: "Exoneração de um ocupante de cargo comissionado CAS 1, com efeitos retroativos a 01/02/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA094%2F2026%2C-de-25-de-fevereiro-de-2026"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 095/2026 — exoneração CAS 5",
    detail: "Exoneração de um ocupante de cargo comissionado CAS 5, com efeitos retroativos a 01/02/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA095%2F2026%2C-de-25-de-fevereiro-de-2026"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 097/2026 — exoneração CAS 2",
    detail: "Exoneração de um ocupante de cargo comissionado CAS 2, com efeitos retroativos a 01/02/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA097%2F2026%2C-de-25-de-fevereiro-de-2026"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 101/2026 — exoneração CAS 1",
    detail: "Exoneração de um ocupante de cargo comissionado CAS 1, com efeitos retroativos a 01/02/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA101%2F2026%2C-de-25-de-fevereiro-de-2026"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 284/2026 — exoneração a pedido",
    detail: "Exoneração a pedido de um ocupante de cargo comissionado CAS 3, com efeitos retroativos a 03/08/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA284%2F2026---exonera%C3%A7%C3%A3o---vanessa-barbosa-da-silva"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 285/2026 — exoneração a pedido",
    detail: "Exoneração a pedido de um ocupante de cargo comissionado CAS 4, com efeitos retroativos a 03/08/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA285%2F2026---exonera%C3%A7%C3%A3o---thaiana-f%C3%A9lix-de-mello"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 286/2026 — exoneração a pedido",
    detail: "Exoneração a pedido de um ocupante de cargo comissionado CAS 3, com efeitos retroativos a 17/08/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA286%2F2026---exonera%C3%A7%C3%A3o---ulissys-vinicius-dos-santos-bandeira"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 287/2026 — nomeação CAS 3",
    detail: "Nomeação de um ocupante para cargo comissionado CAS 3 na Secretaria Municipal de Saúde, com efeitos em 20/08/2026. Registro agregado, sem nome ou matrícula no banco.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA287%2F2026---nomea%C3%A7%C3%A3o---julia-danielle-araujo-de-andrade"
  },
  {
    title: "Cruzeiro do Sul — Concorrência Eletrônica nº 012/2026, processamento da folha",
    detail: "Contratação do Banco Santander Brasil S.A. para cessão onerosa do direito de processamento, gerenciamento e operacionalização da folha municipal, abrangendo servidores efetivos, contratados, comissionados e pensionistas. Valor global adjudicado: R$ 6.965.970,00. Trata-se de valor da cessão onerosa à instituição financeira, não de despesa municipal nem do total da folha de salários.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/ce-n%C2%B0-012%2F2026---contrata%C3%A7%C3%A3o-de-institui%C3%A7%C3%A3o-financeira"
  },
  {
    title: "Cruzeiro do Sul — RGF do 2º quadrimestre de 2026, Anexo I",
    detail: "Relatório de Gestão Fiscal municipal publicado em 29/09/2026, com Anexo I — Demonstrativo da Despesa com Pessoal. A página oficial confirma a publicação do anexo; os valores ainda aguardam extração e conferência para evitar transcrição incorreta.",
    url: "https://www.cruzeirodosul.ac.gov.br/en/publicacoes-transparencia/rgf-2026-2%C2%BA-quadrimestre"
  },
  {
    title: "Cruzeiro do Sul — Lei nº 1.007/2024, PCCR e quadro efetivo municipal",
    detail: "Lei que organiza o quadro de pessoal e institui o Plano de Cargos, Carreira e Remuneração dos servidores do Poder Executivo municipal. O documento foi catalogado como fonte legal; quantitativos, tabelas e anexos ainda dependem de extração e conferência antes de serem lançados como vagas autorizadas ou valores remuneratórios.",
    url: "https://www.cruzeirodosul.ac.leg.br/leis/leis-sancionadas/2024/lei-1-007-de-2024/view"
  },
  {
    title: "Cruzeiro do Sul — Lei nº 1.027/2025, subsídios do Prefeito, Vice-Prefeito e Secretários",
    detail: "Lei que fixa, para 2025–2028, o subsídio mensal do Prefeito em R$ 30.949,47, do Vice-Prefeito em R$ 29.450,28 e dos Secretários Municipais em R$ 15.474,73. Esses valores são bases legais usadas para calcular as referências remuneratórias do Anexo I da Lei nº 1.045/2025; não representam a folha mensal efetivamente paga.",
    url: "https://www.cruzeirodosul.ac.leg.br/leis/leis-sancionadas/2025/lei-1-027-de-2024/view"
  },
  {
    title: "Cruzeiro do Sul — Lei nº 1.045/2025, Anexo I de agentes políticos e cargos não codificados",
    detail: "Lei municipal que altera o Anexo I da Lei nº 1.025/2024 e fixa quantitativos legais de 12 Secretários Municipais e outras 60 posições distribuídas em 12 categorias. O conjunto totaliza 72 posições legais em 13 categorias. Com as bases da Lei nº 1.027/2025, a ocupação integral corresponderia a R$ 891.740,71 por mês em referências nominais, antes de encargos, 13º, férias e vantagens. Trata-se de simulação do quadro autorizado, não ocupação efetiva nem despesa paga.",
    url: "https://www.cruzeirodosul.ac.leg.br/leis/leis-sancionadas/2025/lei-no-1-045-de-2025#page=5"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 214/2026, exoneração de 25 comissionados",
    detail: "Decreto de 09/06/2026 que relaciona 25 ocupantes de cargos comissionados exonerados, com efeitos retroativos a 01/04/2026. O banco registra apenas a contagem agregada, sem nomes ou matrículas. O evento não é somado automaticamente à redução remuneratória do Decreto nº 169/2026 nem tratado como redução líquida permanente, pois pode haver sobreposição entre atos e nomeações posteriores.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA214%2F2026---exonera%C3%A7%C3%A3o-de-ocupantes-de-cargos-comissionados"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 169/2026, redução de referências remuneratórias CAS",
    detail: "Decreto de 01/04/2026 que readequou para níveis inferiores as referências remuneratórias CAS de 34 ocupantes de cargos comissionados, com efeitos financeiros desde 01/04/2026. O anexo oficial permite contar os servidores alcançados e comparar os níveis anteriores e atuais. O banco registra apenas a quantidade agregada; não importa nomes ou matrículas. O impacto financeiro mensal não foi calculado porque o ato não fornece, isoladamente, a série completa de valores efetivamente pagos.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA169%2F2026---readequa%C3%A7%C3%A3o-de-refer%C3%AAncias-de-remunera%C3%A7%C3%A3o-%28cas%29"
  },
  {
    title: "Cruzeiro do Sul — Decreto nº 371/2026, exoneração geral e revogação de funções gratificadas",
    detail: "Decreto de 30/11/2026, publicado no DOEAC em 01/12/2026, que determinou a exoneração de todos os ocupantes de cargos em comissão da Administração Direta e Indireta e revogou funções gratificadas, funções de confiança e gratificações transitórias. O comunicado municipal afirma que equipes técnicas e serviços essenciais serão reconduzidos de imediato. O ato não informa o número de pessoas atingidas nem a economia financeira; a apuração exige comparar folhas anteriores e posteriores e acompanhar novas nomeações.",
    url: "https://www.cruzeirodosul.ac.gov.br/publicacoes-transparencia/decreto-n%C2%BA3712026-exonera%C3%A7%C3%A3o-dos-ocupantes-de-cargos-em-comiss%C3%A3o-e-revoga%C3%A7%C3%A3o-das-fun%C3%A7%C3%B5es-gratificadas"
  },
  {
    title: "TJAC IA — resumo do DEC 2.865/2026 sobre notificação fiscal do TCE-AC",
    detail: "Portal TJAC IA que informa ter consultado o Diário Eletrônico de Contas nº 2.865, páginas 7 a 10, relativo ao 1º quadrimestre de 2026, processo nº 150.069. O resumo informa que o limite de 54% foi superado em todos os cenários examinados, mas que o percentual exato depende de revisão. O link não é o PDF original do DEC; o inteiro teor do processo e a memória de cálculo devem ser conferidos antes de publicar índice definitivo.",
    url: "https://tjac.ia.br/noticias/tce-dec2865-gastos-pessoal-quatro-municipios/"
  },
  {
    title: "ac24horas — cobertura dos percentuais de despesa com pessoal de Cruzeiro do Sul",
    detail: "Reportagem de 26/11/2026 atribui à análise técnica do TCE DTP de R$ 243.198.046,97 e RCL ajustada de R$ 400.503.860,56, equivalentes a 60,72%, com possível revisão para 61,86%. Informação secundária; o resumo do DEC 2.865 ressalva que o percentual exato ainda depende de revisão.",
    url: "https://ac24horas.com/2026/11/26/tce-determina-que-prefeitura-de-cruzeiro-do-sul-reduza-gastos-com-pessoal-que-ultrapassam-limite-legal/"
  },
  {
    title: "Juruá Online — declaração sobre mais de 300 exonerações em Cruzeiro do Sul",
    detail: "Reportagem de 01/12/2026 atribui ao secretário municipal a informação de que mais de 300 comissionados foram exonerados e que a maioria do corpo técnico seria renomeada. O número não consta no Decreto nº 371/2026 e permanece como declaração reportada, pendente de confronto com folha e atos de nomeação.",
    url: "https://juruaonline.com.br/prefeitura-de-cruzeiro-do-sul-exonera-mais-de-300-comissionados-e-exigira-certidao-criminal-para-renomeacoes/"
  },
  {
    title: "Prefeitura de Cruzeiro do Sul — Comunicado sobre reorganização administrativa",
    detail: "Comunicado municipal de 01/12/2026 que associa o Decreto nº 371/2026 à notificação do TCE e informa que profissionais de áreas técnicas e serviços essenciais serão reconduzidos de imediato. É manifestação da Administração, não comprovação independente de quantitativos, renomeações ou economia financeira.",
    url: "https://www.cruzeirodosul.ac.gov.br/post/ap%C3%B3s-notifica%C3%A7%C3%A3o-do-tce-prefeitura-de-cruzeiro-do-sul-promove-reorganiza%C3%A7%C3%A3o-administrativa-para-red"
  },
  {
    title: "Prefeitura de Cruzeiro do Sul — Designação de gestores e fiscais de contratos",
    detail: "Página oficial que reúne portarias de designação dos responsáveis pela gestão e fiscalização dos contratos municipais. A página lista atos de 2025, 2024, 2023, 2022 e 2021; informa que o conteúdo acompanha as publicações do Diário Oficial. A coleta de portarias ainda depende de leitura e vinculação individual a cada contrato.",
    url: "https://www.cruzeirodosul.ac.gov.br/paginas/fiscal-de-contratos"
  },
  {
    title: "Prefeitura de Rio Branco — Portal da Transparência",
    detail: "Área municipal com consulta de pessoal, despesas, contratações, obras e emendas.",
    url: "https://transparencia.riobranco.ac.gov.br/portal-transparencia/"
  },
  {
    title: "Prefeitura de Acrelândia — Portal da Transparência",
    detail: "Portal oficial com áreas identificadas para despesas, pessoal e folhas de pagamento, contratos, licitações, obras, receitas, relatórios fiscais e dados abertos. A existência das consultas foi catalogada; os registros ainda não foram importados para a base.",
    url: "https://www.acrelandia.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Epitaciolândia — Portal da Transparência",
    detail: "Portal oficial com consultas de despesas, folhas de pagamento, contratos e fiscais, licitações, receitas, obras, estrutura organizacional, dados abertos e relatórios fiscais. A fonte foi catalogada, sem importação de registros.",
    url: "https://www.epitaciolandia.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Feijó — Portal da Transparência",
    detail: "Portal oficial com áreas de dados abertos e APIs, despesas, folhas de pagamento, contratos e fiscais, receitas, licitações, obras e relatórios fiscais. A fonte foi catalogada, sem importação de registros.",
    url: "https://www.feijo.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Porto Acre — Portal da Transparência",
    detail: "Portal oficial com consultas de pessoal, folhas de pagamento, despesas, receitas, contratos, licitações, obras e dados abertos. A página informa exportação em formatos abertos e periodicidade mensal; a página principal foi atualizada em 10/06/2025. A fonte foi catalogada, sem importação de registros.",
    url: "https://www.portoacre.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Brasiléia — Portal da Transparência",
    detail: "Portal oficial municipal com áreas de despesas com pessoal, folhas de pagamento, remuneração, contratos, licitações, contas públicas e dados abertos. A fonte foi catalogada, sem importação automática dos registros.",
    url: "https://www.brasileia.ac.gov.br/paginas/mapa-do-site"
  },
  {
    title: "Prefeitura de Brasiléia — Dados Abertos e API JSON",
    detail: "O município informa que as consultas do portal são disponibilizadas por API em formato JSON, sem restrições. A documentação foi identificada e catalogada; a integração e a validação dos registros ainda precisam ser realizadas.",
    url: "https://www.brasileia.ac.gov.br/paginas/dados-abertos"
  },
  {
    title: "Prefeitura de Sena Madureira — Portal da Transparência",
    detail: "Portal oficial municipal com consultas de transparência e exportação de arquivos em formatos abertos. A fonte foi catalogada; não significa que os dados tenham sido importados ou conferidos.",
    url: "https://www.senamadureira.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Tarauacá — Portal da Transparência",
    detail: "Portal oficial municipal com consultas de receitas, despesas, contas públicas, contratos, licitações e dados abertos. A fonte foi catalogada; não significa que os dados tenham sido importados ou conferidos.",
    url: "https://www.tarauaca.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Xapuri — Portal da Transparência",
    detail: "Portal oficial municipal com consultas de contratos, fiscais de contrato, receitas, dados abertos e relatórios fiscais. A fonte foi catalogada; não significa que os dados tenham sido importados ou conferidos.",
    url: "https://www.xapuri.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Assis Brasil — Portal da Transparência",
    detail: "Portal oficial do Executivo municipal com consultas de transparência e arquivos exportáveis em formatos abertos. A fonte foi catalogada; os dados não foram importados para a base.",
    url: "https://www.assisbrasil.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Bujari — Portal da Transparência",
    detail: "Portal oficial com áreas de orçamento, contas públicas, pessoal, folha, contratos, licitações e dados abertos. A fonte foi catalogada; os dados não foram importados para a base.",
    url: "https://www.bujari.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Capixaba — Portal da Transparência",
    detail: "Portal oficial com consultas de despesas, receitas, pessoal, folha, contratos, licitações e dados abertos, incluindo exportação de arquivos em formatos abertos. A fonte foi catalogada; os dados não foram importados para a base.",
    url: "https://www.capixaba.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Mâncio Lima — Portal da Transparência",
    detail: "Portal oficial do Executivo municipal com consultas de transparência e informações administrativas. A fonte foi catalogada; os dados não foram importados para a base.",
    url: "https://www.manciolima.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Rodrigues Alves — Portal da Transparência",
    detail: "Portal oficial com consultas de transparência e arquivos exportáveis em formatos abertos, além de áreas para contratos e serviços ao servidor. A fonte foi catalogada; os dados não foram importados para a base.",
    url: "https://www.rodriguesalves.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Senador Guiomard — Portal da Transparência",
    detail: "Portal oficial com consultas de receitas, despesas, contas públicas, relatórios fiscais e arquivos exportáveis em formatos abertos. A fonte foi catalogada; os dados não foram importados para a base.",
    url: "https://www.senadorguiomard.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Manoel Urbano — Portal da Transparência",
    detail: "Portal oficial com áreas de orçamento, contas públicas, licitações, contratos, pessoal e publicações oficiais. A fonte foi catalogada; os dados ainda não foram importados para a base.",
    url: "https://www.manoelurbano.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Marechal Thaumaturgo — Portal da Transparência",
    detail: "Portal oficial municipal com consultas de transparência, dados abertos, contratos, licitações e relatórios fiscais. A fonte foi catalogada; os dados ainda não foram importados para a base.",
    url: "https://www.marechalthaumaturgo.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Plácido de Castro — acesso ao Portal da Transparência",
    detail: "Página oficial de perguntas frequentes que orienta o acesso ao portal municipal, onde são disponibilizadas informações de receitas, despesas, licitações e contas públicas. A fonte de navegação foi catalogada; os dados ainda não foram importados.",
    url: "https://www.placidodecastro.ac.gov.br/paginas/faq-transparencia"
  },
  {
    title: "Prefeitura de Porto Walter — Portal da Transparência",
    detail: "Portal oficial municipal com consultas de transparência e arquivos exportáveis em formatos abertos. A fonte foi catalogada; os dados ainda não foram importados para a base.",
    url: "https://www.portowalter.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Santa Rosa do Purus — Dados Abertos e API JSON",
    detail: "O município informa que as consultas do portal podem ser acessadas por API em formato JSON, com documentação e opções de exportação. A integração ainda não foi realizada.",
    url: "https://www.santarosadopurus.ac.gov.br/paginas/dados-abertos"
  },
  {
    title: "Prefeitura de Santa Rosa do Purus — Publicações oficiais",
    detail: "Portal de publicações com documentos de licitações, contratos, legislação e contas públicas, com exportação CSV e JSON. Seis contratos de 2026 (nº 050 e nº 052 a 056) foram cadastrados no módulo de fiscalização. Os registros permanecem pendentes de conferência complementar. Valores contratuais não são pagamentos realizados; o contrato nº 053 contém divergência entre prazo de 6 meses e referência a 5 anos, e o nº 056 tem subtotal visível de R$ 4.013,50, sem confirmação do valor global completo.",
    url: "https://www.santarosadopurus.ac.gov.br/bdpublicacoes"
  },
  {
    title: "Santa Rosa do Purus — Termo de Retificação do Contrato nº 050/2026",
    detail: "Retificação oficial publicada em 29/09/2026 que corrige o órgão contratante do Contrato nº 050/2026: de Assistência Social para Secretaria Municipal de Educação. O contrato tem valor estimado de R$ 2.320,00 e fornecimento sob demanda.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/termo-de-retifica%C3%A7%C3%A3o-extrato-do-contrato-n%C2%BA0502026"
  },
  {
    title: "Santa Rosa do Purus — Portaria nº 417/2026, gestor e fiscal do Contrato nº 052/2026",
    detail: "Ato oficial de designação de gestor e fiscal para o Contrato nº 052/2026, relativo ao fornecimento de material permanente.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/portaria-n%C2%BA4172026-fiscal-e-gestor-do-contrato-n%C2%BA0522026-pp-srp-n%C2%BA0042025"
  },
  {
    title: "Santa Rosa do Purus — Extrato do Contrato nº 052/2026",
    detail: "Fornecimento sob demanda de mobiliário, refrigeração e eletroeletrônicos. Extrato publicado em 26/11/2026; valor informado de R$ 17.179,00.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n%C2%BA0522026-jn.-c.-pessoa-ltda-pp-srp-n%C2%B00042025-doeac-n%C2%BA14402"
  },
  {
    title: "Santa Rosa do Purus — Extrato do Contrato nº 053/2026",
    detail: "Contratação de software e serviços de implantação, migração de dados, treinamento e suporte, com valor global publicado de R$ 282.199,00. O quadro de preços indica seis meses, mas a cláusula 14.2 menciona cinco anos; o objeto contém referência textual a Plácido de Castro. A Portaria nº 420/2026 designa gestor e fiscais, mas sua data interna (16/06/2026) diverge da publicação no DOE (17/11/2026). Registro pendente de conferência com contrato assinado, ata e empenhos.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n%C2%BA0532026-paulo-freitas-da-silva-pp-srp-n%C2%BA0362025-loca%C3%A7%C3%A3o-de-softwares-web-doeac-n%C2%BA14388"
  },
  {
    title: "Santa Rosa do Purus — Portaria nº 420/2026, gestor e fiscais do Contrato nº 053/2026",
    detail: "Ato de designação do gestor e dos fiscais do contrato de software. O texto informa data interna de 16/06/2026, enquanto a publicação no Diário Oficial consta em 17/11/2026; também reproduz referência textual a Plácido de Castro. Mantido como fonte pendente de conferência cruzada.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/portaria-n%C2%BA4202026-fiscal-e-gestor-do-contrato-n%C2%BA0532026-pp-srp-n%C2%BA0362026"
  },
  {
    title: "Santa Rosa do Purus — Extrato do Contrato nº 054/2026",
    detail: "Fornecimento sob demanda de material permanente para a Secretaria Municipal de Administração. Extrato publicado em 27/11/2026; valor informado de R$ 19.715,00.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n-054-2026-n-c-pessoa-ltda-d-p-mwzi432z9cim92ll4hjr2d0ru7kv"
  },
  {
    title: "Santa Rosa do Purus — Extrato do Contrato nº 055/2026",
    detail: "Fornecimento sob demanda de material permanente para a Secretaria Municipal de Assistência Social. Extrato publicado em 27/11/2026; valor informado de R$ 7.410,00.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n-055-2026-alexandre-de-souz-p-mwzi432zc9q7em7wl7eobytgzoik"
  },
  {
    title: "Santa Rosa do Purus — Extrato do Contrato nº 056/2026",
    detail: "Fornecimento sob demanda de material permanente para a Secretaria Municipal de Assistência Social. Extrato publicado em 30/11/2026; os itens visíveis somam R$ 4.013,50 (bebedouro e impressora), mas o portal não permite confirmar se o trecho contém todos os itens nem o valor global completo.",
    url: "https://www.santarosadopurus.ac.gov.br/publicacoes-transparencia/extrato-do-contrato-n-056-2026-n-c-pessoa-ltda-d-p-mx3p8912y38mfr18z7wbwzgxesnv"
  },
  {
    title: "Prefeitura de Jordão — Portal da Transparência",
    detail: "Portal oficial com consultas de despesas, pessoal e folhas de pagamento, contratos, licitações, obras, receitas e dados abertos. A fonte foi catalogada; os dados ainda não foram importados para a base.",
    url: "https://www.jordao.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Jordão — Dados Abertos e API JSON",
    detail: "O município informa que as consultas do portal são disponibilizadas por API em formato JSON, com documentação e bases estruturadas. A integração ainda não foi realizada.",
    url: "https://www.jordao.ac.gov.br/paginas/dados-abertos"
  },
  {
    title: "Prefeitura de Jordão — Publicações oficiais",
    detail: "Portal de publicações com milhares de documentos de licitações, contratos, legislação e contas públicas, com exportação CSV e JSON. Os documentos ainda não foram importados para a base.",
    url: "https://www.jordao.ac.gov.br/bdpublicacoes"
  },
  {
    title: "Prefeitura de Porto Acre — Portal da Transparência do Executivo",
    detail: "Portal oficial do Executivo municipal com atalhos para despesas, empenhos, pessoal e folhas, licitações, contratos, RGF, RREO, legislação e dados abertos. A página institucional informa atualização em 10/06/2025; os sistemas vinculados podem ter atualização própria.",
    url: "https://www.portoacre.ac.gov.br/paginas/transparencia"
  },
  {
    title: "Prefeitura de Porto Acre — despesas com pessoal e folha",
    detail: "Página oficial atualizada em 26/10/2026, com links para tabela de cargos e salários, despesas com pessoal, folha, servidores ativos, servidores cedidos e terceirizados. O município declara não ter contratado estagiários entre 2020 e 2026 e não ter contratado terceirizados entre 2020 e 2025; para 2026, publica relação de prestadores terceirizados. A plataforma não replica listas nominais.",
    url: "https://www.portoacre.ac.gov.br/paginas/despesas-com-pessoal"
  },
  {
    title: "Porto Acre — licitações no LICON/TCE-AC",
    detail: "Atalho institucional para consulta de licitações da Prefeitura Municipal de Porto Acre no sistema LICON do Tribunal de Contas do Estado do Acre. A consulta automatizada do destino apresentou restrição de acesso; os dados ainda não foram importados.",
    url: "https://externo.tceac.tc.br/portaldaslicitacoes/licitacoes_entidade/licitacoes_entidade.php?ID_ENTIDADE=19&aba=licitacoes"
  },
  {
    title: "Porto Acre — contratos no LICON/TCE-AC",
    detail: "Atalho institucional para consulta de contratos da Prefeitura Municipal de Porto Acre no sistema LICON/TCE-AC. Os valores contratuais devem ser separados de empenhos, liquidações e pagamentos; nenhum registro foi presumido.",
    url: "https://externo.tceac.tc.br/portaldaslicitacoes/licitacoes_entidade/licitacoes_entidade.php?ID_ENTIDADE=19&aba=contrato"
  },
  {
    title: "Prefeitura de Porto Acre — Relatórios de Gestão Fiscal",
    detail: "Página oficial de publicação dos RGF do Executivo municipal. O link foi catalogado, mas os anexos ainda precisam ser extraídos e conferidos.",
    url: "https://www.portoacre.ac.gov.br/contabilidade?Tipo=RGF"
  },
  {
    title: "Prefeitura de Porto Acre — publicações oficiais de contratos e licitações",
    detail: "Portal municipal de publicações oficiais, com mais de sete mil documentos listados e exportação CSV/JSON. Foram conferidos e cadastrados seis extratos de contratos de novembro de 2026 (nº 201, 203, 205, 206, 207 e 208), com objetos e valores globais discriminados no módulo de fiscalização. A fonte é o próprio extrato municipal; não comprova execução financeira.",
    url: "https://www.portoacre.ac.gov.br/bdpublicacoes"
  },
  {
    title: "Câmara Municipal de Porto Acre — Portal da Transparência do Legislativo",
    detail: "Portal oficial do Poder Legislativo municipal, com acesso a dados de execução orçamentária, receitas e despesas, contratos, licitações, folha de pagamento, atos e sessões legislativas. A página informa a disponibilização de exportações em formatos abertos.",
    url: "https://www.portoacre.ac.leg.br/paginas/transparencia"
  },
  {
    title: "Câmara Municipal de Porto Acre — RGF do 2º quadrimestre de 2026",
    detail: "Portaria nº 040/2026, de 28/09/2026, que divulga o Relatório de Gestão Fiscal do Poder Legislativo referente ao 2º quadrimestre de 2026. O ato foi localizado, mas os valores do demonstrativo anexo ainda precisam ser extraídos.",
    url: "https://www.portoacre.ac.leg.br/publicacoes-transparencia/portaria-n%C2%BA-0402026-divulgar-o-relat%C3%B3rio-de-gest%C3%A3o-fiscal-referente-ao-2%C2%BA-segundo-quadrimestre-de-2026"
  },
  {
    title: "Câmara Municipal de Porto Acre — publicações oficiais",
    detail: "Repositório institucional de atos, relatórios, portarias, resoluções, atas, frequência parlamentar e documentos do Legislativo municipal. O relatório anual de gestão de 2025 informa a manutenção de dados sobre folha, contratos, licitações e atividade legislativa.",
    url: "https://www.portoacre.ac.leg.br/"
  },
  {
    title: "TRE-AC — resultados das eleições municipais de 2024",
    detail: "Referência oficial para os resultados eleitorais municipais.",
    url: "https://www.tre-ac.jus.br/eleicoes/eleicoes-2024/resultado-das-eleicoes-municipais-de-2024"
  },
  {
    title: "Câmara Municipal de Cruzeiro do Sul — vereadores",
    detail: "Diretório institucional usado para conferência da composição legislativa municipal.",
    url: "https://www.cruzeirodosul.ac.leg.br/institucional/mesa-diretora"
  }
];

export default function MetodologiaPage() {
  return (
    <main className="directory-page">
      <div className="wrap directory-wrap">
        <Link href="/" className="directory-back">← Página inicial</Link>
        <span className="section-kicker">TRANSPARÊNCIA METODOLÓGICA</span>
        <h1>Metodologia e fontes</h1>
        <p className="directory-intro">
          O Banco de Dados Políticos AC organiza informações públicas sobre mandatos,
          atividade institucional, estrutura administrativa e avaliações cidadãs.
          Esta página explica os critérios de publicação e identifica as fontes consultadas. As tabelas legais de remuneração são apresentadas separadamente da folha efetivamente paga e da quantidade de cargos ocupados.
        </p>

        <div className="profile-section">
          {principles.map((item, index) => (
            <article className="profile-record" key={item.title}>
              <div>
                <span className="section-kicker">CRITÉRIO {index + 1}</span>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </div>
            </article>
          ))}
        </div>

        <section className="profile-section">
          <h2>Fontes oficiais consultadas</h2>
          <p className="directory-intro">
            Relação de portais e sistemas identificados para coleta e conferência.
            A inclusão de uma fonte nesta lista não significa que todos os seus dados já
            tenham sido importados ou validados na base.
          </p>
          {sources.map((source) => (
            <article className="profile-record" key={source.url}>
              <div>
                <strong><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></strong>
                <p>{source.detail}</p>
              </div>
            </article>
          ))}
          <p className="directory-note">Catálogo atualizado em 02/12/2026. A inclusão de uma fonte não significa que todos os seus dados tenham sido conferidos; a data de atualização de cada sistema pode ser diferente e é indicada na respectiva página de origem.</p>
        </section>

        <p className="directory-note">
          Consulte também: <Link href="/vereadores">vereadores dos municípios</Link>,{" "}
          <Link href="/fiscalizacao">fiscalização de despesas, contratos e cargos comissionados</Link>{" "}
          e <Link href="/pessoal">estrutura de pessoal vinculada aos mandatos</Link>.
        </p>

        <div className="directory-empty">
          <strong>Limites atuais da base</strong>
          <p>
            A base contém registros de mandatos, ações legislativas e fontes documentais,
            mas a cobertura municipal, a importação de folhas de pagamento e a conferência
            de estruturas administrativas ainda estão em desenvolvimento. Nenhum dado
            ausente deve ser interpretado como zero, inexistência ou regularidade.
          </p>
        </div>

        <p className="directory-note">
          O Banco de Dados Políticos AC é uma iniciativa independente, sem vínculo partidário.
          Não substitui os portais oficiais, os órgãos de controle ou os meios legais
          de contestação e acesso à informação.
        </p>
      </div>
    </main>
  );
}
