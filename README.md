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
