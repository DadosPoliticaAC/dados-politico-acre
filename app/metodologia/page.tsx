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
    title: "Dados de pessoal e gastos",
    body: "Informações sobre cargos em comissão, gabinetes e custos devem ser apresentadas de forma agregada, com período de referência e fonte pública. Dados ausentes não são tratados como zero."
  },
  {
    title: "Correções e atualização",
    body: "Informações podem ser corrigidas quando houver documentação idônea. O registro deve preservar a indicação de fonte e a situação de conferência, evitando alterações sem justificativa."
  }
];

export default function MetodologiaPage() {
  return (
    <main className="directory-page">
      <div className="wrap directory-wrap">
        <Link href="/" className="directory-back">← Página inicial</Link>
        <span className="section-kicker">TRANSPARÊNCIA METODOLÓGICA</span>
        <h1>Como o Observatório funciona</h1>
        <p className="directory-intro">
          O Observatório Político do Acre organiza informações públicas sobre mandatos,
          atividade institucional, estrutura administrativa e avaliações cidadãs.
          Esta página explica os critérios usados para apresentar esses dados.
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

        <p className="directory-note">Consulte também os módulos públicos: <Link href="/vereadores">vereadores dos 22 municípios</Link>, <Link href="/fiscalizacao">fiscalização de despesas, contratos e cargos comissionados</Link> e <Link href="/pessoal">estrutura de pessoal vinculada aos mandatos</Link>.</p>

        <div className="directory-empty">
          <strong>Limites atuais da base</strong>
          <p>
            A base contém registros de mandatos com links de referência, mas os registros
            ainda dependem de conferência documental individual. A cobertura de vereadores,
            despesas e cargos comissionados está em desenvolvimento. Nenhum dado ausente
            deve ser interpretado como zero, inexistência ou regularidade.
          </p>
        </div>

        <p className="directory-note">
          O Observatório é uma iniciativa independente, sem vínculo partidário.
          Não substitui os portais oficiais, os órgãos de controle ou os meios legais
          de contestação e acesso à informação.
        </p>
      </div>
    </main>
  );
}
