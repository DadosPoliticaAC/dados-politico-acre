# Registro de fontes e critérios — Observatório Político do Acre

Este registro orienta a coleta de dados. A existência de um portal oficial não significa que todos os seus módulos ofereçam API pública ou exportação automatizável. Cada integração deve registrar o método de acesso, o período consultado e o resultado da coleta.

## Fontes oficiais e portais de referência

| Fonte | Abrangência | Informações úteis | Acesso / integração |
|---|---|---|---|
| [Portal da Transparência do Estado do Acre](https://transparencia.ac.gov.br/) | Executivo estadual | Receitas, despesas, contratos, licitações, obras, pessoal, terceirizados e tabelas salariais | Portal oficial; verificar exportação CSV/JSON por módulo |
| [Remuneração mensal do Estado](https://transparencia.ac.gov.br/servidores) | Executivo estadual | Órgão, cargo, lotação, vínculo, bruto, descontos e líquido por período | Página informa exportação PDF/CSV/JSON; dados de servidores devem ser agregados antes de exibição |
| [Tabelas salariais do Executivo estadual](https://transparencia.ac.gov.br/index.php/conteudo/tabelas-salariais-do-poder-executivo) | Executivo estadual | Estrutura remuneratória e valores legais dos cargos | Tabelas vigentes por exercício; não equivalem ao pagamento individual do agente político |
| [Portal de Dados Abertos do Acre](https://dados.ac.gov.br/) | Estadual | Conjuntos de dados reutilizáveis | API CKAN; integração existente consulta metadados do catálogo, não importa automaticamente o conteúdo dos arquivos |
| [Portal da Transparência de Rio Branco](https://portalcgm.riobranco.ac.gov.br/portal/) | Executivo municipal de Rio Branco | Estrutura organizacional, pessoal, contratos, despesas, obras, diárias e documentos de gestão | Portal municipal; validar exportação/API de cada módulo |
| [Demonstrativos de diárias de Rio Branco](https://portalcgm.riobranco.ac.gov.br/portal/diarias/demonstrativo-das-concessoes-e-comprovacoes/) | Executivo municipal de Rio Branco | Diárias por órgão e período | Página informa portal com atualização diária, filtros e exportação em dados abertos |
| [Portal da Transparência do Senado](https://www12.senado.leg.br/transparencia) | Federal — senadores | Remuneração, cotas, despesas, contratos e estrutura de gabinete, conforme dados publicados | Integração a verificar por módulo |
| [Portal da Transparência da Câmara dos Deputados](https://www.camara.leg.br/transparencia/) | Federal — deputados | Cota parlamentar, verba de gabinete, pessoal, presença e atividade legislativa | Integração a verificar por módulo |
| [ALEAC — SAPL](https://sapl.al.ac.leg.br/sistema/bancada/) | Estadual — deputados estaduais | Composição parlamentar e atividade legislativa | Portal institucional; validar a composição e o período de cada parlamentar antes de marcar como verificado |
| [TCE-AC](https://www.tceac.tc.br/) | Fiscalização estadual e municipal | Dados fiscais, licitações, contratos, pessoal e prestação de contas sujeitos à divulgação pelo Tribunal | Priorizar bases abertas e sistemas oficiais disponibilizados pelo Tribunal |

## Regras de interpretação

1. **Remuneração do agente político:** registrar subsídio/remuneração do titular separadamente de diárias, verbas indenizatórias, cotas parlamentares, verba de gabinete e gastos com pessoal.
2. **Pessoal:** exibir somente totais agregados por órgão, categoria e mês. Não copiar nomes, CPF, matrícula ou fichas individuais de servidores para perfis políticos.
3. **Despesas:** distinguir dotação, valor empenhado, liquidado e pago. Não somar estágios diferentes como se fossem despesas distintas.
4. **Projetos e obras:** distinguir valor previsto, contratado, empenhado, pago e execução física. Não chamar projeto de concluído sem evidência de conclusão.
5. **Atividade legislativa:** distinguir proposição apresentada, em tramitação, aprovada, rejeitada, arquivada e norma sancionada/promulgada.
6. **Período:** todo número exibido deve indicar competência/período, data de coleta e órgão responsável.
7. **Ausência de dado:** exibir “não localizado”, “não publicado” ou “aguardando integração”; nunca converter ausência em zero.
8. **Confiabilidade:** portal oficial é fonte primária para o dado que o órgão publica. A plataforma deve preservar contexto, dicionário de campos, atualização e limitações da publicação.
9. **Comparabilidade:** comparar apenas registros com o mesmo conceito, unidade, período e estágio contábil.
10. **Independência editorial:** indicadores oficiais, avaliação editorial e avaliação popular permanecem separados.

## Estado técnico conhecido e limites atuais

- A base contém 59 registros de mandatos: 22 municipais (prefeitos), 26 estaduais (24 deputados e dois períodos da mesma governadora) e 11 federais (8 deputados e 3 senadores). Todos possuem URL de referência cadastrada, mas nenhum foi marcado como verificado até a última conferência técnica. O mandato futuro de Mailza Assis foi separado do exercício atual: início previsto em 06/01/2027, conforme art. 28 da Constituição Federal e EC 111/2021.
- Os 3 registros de sucessão municipal (Acrelândia, Epitaciolândia e Rio Branco) usam, por enquanto, uma referência secundária e exigem conferência em atos oficiais municipais.
- Não há vereadores cadastrados na base; os 22 registros municipais atuais são prefeitos. Portanto, a cobertura municipal está incompleta.
- A composição da ALEAC e as filiações partidárias dos deputados estaduais ainda exigem conferência individual em fonte oficial.
- Existe integração com a API CKAN do Portal de Dados Abertos do Acre para consultar e salvar metadados dos conjuntos de dados.
- A integração de catálogo não significa que os arquivos CSV/JSON tenham sido baixados, normalizados, associados a mandatos ou publicados em perfis.
- O portal estadual de transparência informa que publica remuneração, despesas, contratos, licitações, obras e estrutura organizacional, e identifica sistemas de origem como SICAF, Turmalina, GRP e LICON.
- A página de remuneração estadual informa exportação em PDF, CSV e JSON e apresenta campos como órgão, cargo, lotação, bruto, descontos e líquido. A importação deve filtrar e agregar com cuidado, sem expor dados pessoais desnecessários.
- O Portal de Transparência estadual esclarece que cobre o Poder Executivo estadual; os demais Poderes e órgãos autônomos possuem portais próprios.


## Fonte eleitoral para composição municipal (mandato 2025–2028)

- [TSE — Resultados das Eleições 2024](https://dadosabertos.tse.jus.br/dataset/resultados-2024): conjunto oficial com votação nominal por município/zona e relatório de totalização por UF. É a fonte primária para conferir eleitos e votação. A importação exige filtrar a UF AC, identificar os códigos de município/cargo, validar situação final e conciliar nomes/partidos antes de inserir vereadores. O conjunto de resultados não deve ser confundido com a lista de candidatos: votação nominal isolada não comprova posse, suplência ou exercício atual.
- [TSE — especificações técnicas da divulgação de resultados 2024](https://www.tse.jus.br/eleicoes/informacoes-tecnicas-sobre-a-divulgacao-de-resultados-2024): documenta os arquivos JSON oficiais e as regras para construção das URLs de divulgação.

A base atual não contém vereadores. A próxima importação municipal deve partir dos dados oficiais do TSE, com validação posterior de diplomação, posse e eventuais substituições nas Câmaras Municipais. Até essa conferência, não apresentar lista de vereadores como composição atual.

## Próxima etapa de integração

Para cada módulo, identificar e testar a URL real de exportação/API, baixar uma amostra, conferir o dicionário de dados, definir chave e competência, criar rotina idempotente de importação e só então associar os registros aos perfis. Não marcar uma fonte como sincronizada quando apenas sua página inicial ou metadados tiverem sido consultados.
