# Banco de Dados Políticos AC

Plataforma independente para organizar, consultar e fiscalizar informações públicas sobre representantes, mandatos, atividade legislativa e estrutura administrativa no Acre. O recorte histórico começa em 2024.

## Funcionalidades

- Consulta pública por município, cargo e esfera de governo.
- Perfis individuais com histórico de mandatos e biografia.
- Registro administrativo de políticos, partidos, mandatos e fontes.
- Registro de atividade institucional, compromissos públicos e estrutura agregada de pessoal.
- Catálogo de conjuntos de dados abertos.
- Identificação visível de registros verificados e pendentes.
- Mapas dos 22 municípios do Acre.
- Ranking de ações institucionais, limitado a registros com fonte conferida.
- Painel de despesas, contratos, cargos em comissão e custos agregados.

## Rotas

- `/` — página inicial.
- `/consulta` — consulta de representantes.
- `/vereadores` — diretório de vereadores por município e histórico de substituições.
- `/ranking` — atividade institucional com fonte conferida.
- `/fiscalizacao` — despesas, contratos e cargos comissionados.
- `/pessoal` — quantitativos e custos agregados.
- `/politico/[id]` — perfil público individual.
- `/login` — autenticação administrativa.
- `/admin` — fontes e catálogo de dados.
- `/admin/cadastros` — cadastro de políticos e mandatos.
- `/admin/monitoramento` — atividade, compromissos, pessoal e revisão de fontes.

## Situação atual da coleta pública

- Retrato do banco em 02/12/2026: 129 fontes ativas, das quais 71 estão documentadas, cobrindo os 22 municípios. O registro de fonte não significa integração automática nem importação completa de seus dados.
- O módulo de fiscalização contém 23 contratos: 17 com fonte conferida e 6 pendentes de conferência complementar. Há 55 registros fiscais/despesas (20 com fonte conferida e 35 registros na série de DTP de Rio Branco, cobrindo 2015–2026; 34 valores da série são aproximados e permanecem pendentes de conferência direta) e 12 atos agregados de movimentação de pessoal conferidos. Ainda não há snapshots mensais de quantitativos de pessoal nem cargos comissionados efetivamente ocupados importados.
- Em Porto Acre, seis extratos de contratos de 2026 foram importados a partir das publicações oficiais municipais: nº 201/2026 (medicamentos, R$ 112.490,70), nº 203/2026 (medicamentos, R$ 106.160,46), nº 205/2026 (combustíveis, R$ 343.777,50), nº 206/2026 (locação de ônibus para transporte escolar, R$ 202.200,00), nº 207/2026 (materiais de consumo e gêneros alimentícios, R$ 5.375,12) e nº 208/2026 (medicamentos, R$ 73.664,20). Valor global contratual somado: R$ 843.667,98. Os registros têm fonte oficial conferida, mas isso não comprova empenho, liquidação, pagamento ou execução integral; os contratos sob demanda podem ter execução parcial.
- Em Porto Acre, a coleta foi ampliada para Executivo e Legislativo: nove fontes oficiais foram catalogadas, incluindo portal da Prefeitura, página de despesas com pessoal atualizada em 26/10/2026, LICON/TCE-AC para licitações e contratos, página municipal de RGF, Portal da Transparência da Câmara e publicações legislativas. A página de pessoal declara ausência de contratação de estagiários em 2020–2026 e de terceirizados em 2020–2025; para 2026, publica relação de prestadores terceirizados. Essas declarações foram registradas apenas como conteúdo documental, sem inferir quantitativos de servidores ou custos. O portal Betha depende de JavaScript e a consulta automatizada não expôs os dados; nenhum contrato, valor de folha ou ocupante de cargo foi presumido. A Câmara publicou a Portaria nº 040/2026, de 28/09/2026, para divulgar seu RGF do 2º quadrimestre de 2026; os valores do anexo ainda precisam ser extraídos.
- O portal de publicações oficiais de Santa Rosa do Purus foi utilizado para cadastrar seis contratos municipais de 2026 (nº 050 e nº 052 a 056) no módulo de fiscalização.
- Em Cruzeiro do Sul, foram importados e conferidos dez registros contratuais: nº 262 (transparência pública, R$ 84.000,00), nº 263 (Escola Nise Varela, R$ 1.728.848,00), nº 308 (manutenção de climatização da Saúde, R$ 340.070,00), nº 309 (obra de abastecimento de água, R$ 571.890,00), nº 347 (reprografia, R$ 449.099,94), nº 420 (plataforma fiscal, R$ 65.000,00), nº 425 (dois veículos, R$ 221.174,00), nº 557 (gêneros alimentícios, R$ 434.985,00), nº 586 (manutenção da frota da Saúde, R$ 351.619,60) e nº 149/2026, com valor global atualizado para R$ 622.190,00 após acréscimo de R$ 123.236,00 (24,70%). Os valores publicados são contratuais e não comprovam pagamentos ou execução financeira.
- Também foi registrado o procedimento CE nº 012/2026, Processo Administrativo nº 181/2026, que adjudicou ao Banco Santander R$ 6.965.970,00 pela cessão onerosa do processamento da folha municipal. Esse valor é uma contrapartida da instituição financeira, não despesa municipal nem total de salários, e fica separado dos totais de contratos de despesa.
- Os seis registros permanecem pendentes de conferência complementar. Valores de extratos são valores contratuais publicados e não devem ser interpretados como pagamentos efetivamente realizados.
- O contrato nº 050/2026 foi corrigido com base em termo de retificação que atribui a contratação à Secretaria Municipal de Educação.
- O contrato nº 053/2026 contém divergência interna entre prazo de seis meses e referência a cinco anos; o nº 056/2026 tem subtotal visível de R$ 4.013,50, mas o valor global completo não foi confirmado.
- A Lei Municipal nº 1.045/2025, Anexo I, prevê 72 posições legais em 13 categorias para Cruzeiro do Sul: 12 Secretários Municipais e 60 outras posições de agentes políticos/cargos comissionados não codificados. O painel separa esse quadro autorizado dos quantitativos efetivamente ocupados, ainda não importados.
- Com base nos subsídios da Lei nº 1.027/2025 e nos percentuais da Lei nº 1.045/2025, a ocupação integral das 72 posições do Anexo I corresponderia a R$ 891.740,71 mensais em referências legais nominais, antes de encargos patronais, 13º, férias e vantagens. É simulação do quadro autorizado, não gasto realizado nem número de ocupantes.
- A Lei Municipal nº 1.007/2024, que institui o PCCR e organiza o quadro efetivo de Cruzeiro do Sul, foi catalogada como fonte. Os anexos e quantitativos do quadro efetivo ainda aguardam extração e conferência.
- O RGF de Cruzeiro do Sul do 2º quadrimestre de 2026 foi catalogado, incluindo o Anexo I de despesa com pessoal. Os valores do anexo ainda aguardam extração e conferência; nenhum percentual foi presumido.
- Em Rio Branco, foram catalogadas as fontes oficiais de legislação de pessoal, PCCRs, tabelas de vencimentos e a LC nº 359/2026. Também foi documentado o Decreto nº 1.582/2024, que determinou exoneração geral de cargos comissionados e revogação de FGs em 31/12/2024, sem informar quantitativo ou economia. A folha detalhada segue pendente de agregação segura por competência, órgão e vínculo.
- O RGF de Rio Branco do 2º quadrimestre de 2025 registra DTP de R$ 808.631.025,60, equivalente a 49,94% da RCL ajustada, no período móvel de 12 meses encerrado em 31/08/2025. O limite máximo era R$ 874.365.185,02 (54%), o prudencial R$ 830.646.925,77 (51,30%) e o de alerta R$ 786.928.666,52 (48,60%). Assim, a DTP superava o limite de alerta, mas permanecia abaixo do prudencial e do máximo. Os valores foram importados como indicadores fiscais agregados, não como folha mensal nem despesa adicional. O RGF de 2026 está catalogado. Uma série histórica secundária reproduzida a partir do SICONFI/RGF Anexo 01 foi cadastrada para Rio Branco, com 35 períodos quadrimestrais de 2015 a 2026. No 1º quadrimestre de 2026, a DTP aproximada foi de R$ 852,0 milhões (48,72% da RCL); no 2º quadrimestre, R$ 898,9 milhões (49,70%). Os valores monetários da série são arredondados a R$ 0,1 milhão e permanecem pendentes de conferência direta, exceto o 2º quadrimestre de 2025, que foi conferido no RGF oficial. Não representam folha mensal nem valores exatos.
- O Decreto nº 169/2026 de Cruzeiro do Sul readequou referências remuneratórias CAS de 34 ocupantes de cargos comissionados, com efeitos financeiros em 01/04/2026. O banco registra o evento de forma agregada, sem nomes ou matrículas; o impacto financeiro não foi calculado.
- O Decreto nº 214/2026 relaciona 25 exonerações de cargos comissionados, com efeitos retroativos a 01/04/2026. O evento é registrado separadamente e não somado ao Decreto nº 169/2026, pois pode haver sobreposição e nomeações posteriores.
- Também foram cadastrados dez atos individuais de 2026 em Cruzeiro do Sul: cinco exonerações e uma nomeação em fevereiro, além de três exonerações e uma nomeação em agosto. Os registros são agregados por ato, sem nomes, CPFs ou matrículas; as datas de efeito retroativo são preservadas.
- Cruzeiro do Sul publicou o Decreto nº 371/2026, com efeitos em 01/12/2026, determinando exoneração geral dos ocupantes de cargos em comissão e revogação de funções gratificadas e de confiança. O quantitativo atingido e a economia financeira ainda não foram apurados; não são presumidos a partir do decreto.
- O resumo do DEC nº 2.865 do TCE informa que o limite de 54% da DTP foi superado em todos os cenários examinados, mas que o percentual exato depende de revisão. Reportagem do ac24horas cita 60,72% da RCL ajustada, com possível revisão para 61,86%; esses percentuais são mantidos como informação secundária, não índice final. O Juruá Online atribuiu ao secretário a declaração de que mais de 300 comissionados foram exonerados, mas esse número não consta do decreto e permanece pendente de conferência. A Prefeitura declarou que equipes técnicas e serviços essenciais seriam reconduzidos; exoneração formal não é tratada como redução permanente de quadro ou economia comprovada.
- A importação de folhas e a apuração de quantitativos efetivamente ocupados de cargos comissionados ainda dependem de validação e agregação de bases oficiais. O portal não replica fichas nominais de servidores.

## Execução local

- Node.js 20.9 ou superior.
- Configurar `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Executar `npm install`, `npm run dev` e abrir `http://localhost:3000`.

## Integridade e metodologia

Ausência de registro não significa zero, inexistência de atividade ou vacância de cargo. Informação não verificada permanece identificada como pendente. Resultado eleitoral, exercício atual, suplência, licença e substituição são eventos distintos e devem ser mantidos no histórico.

Projetos apresentados, projetos aprovados e leis sancionadas são categorias distintas. Indicadores oficiais, avaliações editoriais e avaliações populares permanecem separados. Dados de pessoal são apresentados de forma agregada, sem exposição de CPF ou dados pessoais de servidores.

O catálogo armazena metadados de conjuntos de dados identificados; isso não significa que todos os dados desses conjuntos tenham sido importados ou validados. O portal não substitui os canais oficiais de transparência.

## Publicação

O projeto está conectado à Vercel para implantação a partir do repositório GitHub.
