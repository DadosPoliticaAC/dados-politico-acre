# Observatório Político do Acre

Plataforma independente de organização e acompanhamento de informações públicas sobre mandatos políticos no Acre, com recorte inicial a partir de 2024.

## Funcionalidades implementadas

- Consulta pública de representantes por município, esfera e cargo.
- Perfis individuais com histórico de mandatos e biografia.
- Registro administrativo de políticos e mandatos.
- Registro de atividade institucional, compromissos públicos e dados agregados de estrutura de pessoal.
- Catálogo de conjuntos de dados abertos e cadastro de fontes.
- Identificação de registros verificados e não verificados.
- Mapas interativos de referência do estado e dos 22 municípios do Acre.
- Ranking público por esfera, município e cargo, limitado a ações institucionais com fonte conferida.
- Painel público de pessoal e custos mensais agregados, com separação entre registros conferidos e pendentes.

## Rotas principais

- `/` — página inicial e seleção de consulta.
- `/consulta` — diretório público de representantes.
- `/ranking` — comparação do volume de ações institucionais com fonte conferida.
- `/pessoal` — consulta de quantitativos e custos agregados por mandato.
- `/politico/[id]` — perfil público de um político.
- `/login` — autenticação administrativa.
- `/admin` — fontes e catálogo de dados.
- `/admin/cadastros` — cadastro de políticos e mandatos.
- `/admin/monitoramento` — atividade, compromissos, pessoal agregado e revisão de fontes documentais.

## Requisitos e execução local

- Node.js 20.9 ou superior.
- Configurar `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no ambiente.
- Executar `npm install`, `npm run dev` e abrir `http://localhost:3000`.

## Dados, fontes e transparência

A plataforma depende de registros efetivamente cadastrados e de fontes identificadas. Ausência de registro não significa zero, inexistência de atividade ou vacância de cargo. Informações não verificadas devem permanecer identificadas como tal. Os 58 mandatos iniciais têm fonte de referência cadastrada, mas permanecem pendentes de conferência individual; não devem ser apresentados como verificados. Projetos apresentados, projetos aprovados e leis sancionadas são categorias distintas.

Dados de pessoal devem ser apresentados somente de forma agregada, sem nomes, CPF ou registros individuais de servidores. Indicadores oficiais, avaliações editoriais e avaliações populares devem permanecer separados.

O catálogo de dados abertos armazena metadados dos conjuntos identificados; isso não significa que todos os dados desses conjuntos tenham sido importados ou validados para medir desempenho político.

## Publicação

O projeto está conectado à Vercel para implantação a partir do repositório GitHub.
