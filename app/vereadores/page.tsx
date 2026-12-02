"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Municipality = { id: number; name: string };
type Mandate = { id: string; politician_id: string; position: string; status: string; verified: boolean; source_name: string | null; source_url: string | null; politicians: { name: string } | null };

const TSE_URL = "https://dadosabertos.tse.jus.br/dataset/resultados-2024";
const TSE_RESULTS_URL = "https://www.tse.jus.br/eleicoes/resultados-eleicoes";

export default function VereadoresPage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const [municipalityResult, mandateResult] = await Promise.all([
        supabase.from("municipalities").select("id,name").order("name"),
        supabase.from("mandates")
          .select("id,politician_id,position,status,verified,source_name,source_url,politicians(name)")
          .ilike("position", "%vereador%"),
      ]);
      if (!alive) return;
      if (municipalityResult.error || mandateResult.error) {
        setError(municipalityResult.error?.message || mandateResult.error?.message || "Falha ao consultar a base.");
      } else {
        setMunicipalities((municipalityResult.data || []) as Municipality[]);
        setMandates((mandateResult.data || []) as unknown as Mandate[]);
      }
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const verified = mandates.filter((m) => m.verified);
  const active = mandates.filter((m) => m.status === "active");
  const grouped = municipalities.map((municipality) => {
    const rows = mandates.filter((m) => {
      const row = m as Mandate & { municipality_id?: number };
      return row.municipality_id === municipality.id;
    });
    return { ...municipality, rows };
  });

  return <main className="directory-page"><div className="wrap directory-wrap">
    <Link href="/" className="directory-back">← Página inicial</Link>
    <span className="section-kicker">LEGISLATIVO MUNICIPAL · ACRE</span>
    <h1>Vereadores dos 22 municípios</h1>
    <p className="directory-intro">A apuração será feita em duas etapas: resultado eleitoral oficial do TSE e confirmação do exercício atual do mandato nos registros oficiais de cada Câmara Municipal.</p>

    <div className="profile-section">
      <h2>Critério de conferência</h2>
      <article className="profile-record"><div><strong>1. Resultado eleitoral — TSE</strong><p>Identifica eleitos em 2024, votação nominal, partido e município. O resultado eleitoral não comprova, sozinho, que a pessoa continua exercendo o mandato.</p><a className="profile-source-note" href={TSE_URL} target="_blank" rel="noreferrer">Abrir conjunto oficial de resultados 2024</a> · <a className="profile-source-note" href={TSE_RESULTS_URL} target="_blank" rel="noreferrer">Portal de resultados do TSE</a></div></article>
      <article className="profile-record"><div><strong>2. Exercício atual — Câmara Municipal</strong><p>Confirmação por composição legislativa, termo de posse, atos de convocação de suplente, licenças, afastamentos e substituições. Remuneração, diárias e despesas legislativas também serão coletadas da transparência da Câmara.</p></div></article>
      <article className="profile-record"><div><strong>3. Prefeitura — dados do Executivo</strong><p>Usada para dados de orçamento, transferências, estrutura administrativa e cargos comissionados do Executivo. Não substitui a fonte da Câmara para confirmar o exercício do mandato de vereador.</p></div></article>
    </div>

    <div className="profile-section">
      <h2>Andamento da base</h2>
      {loading && <p className="directory-state">Consultando os 22 municípios…</p>}
      {error && <p className="directory-error" role="alert">Não foi possível consultar a base: {error}</p>}
      {!loading && !error && <>
        <div className="profile-metrics">
          <div className="profile-metric"><span>Municípios cadastrados</span><strong>{municipalities.length}</strong></div>
          <div className="profile-metric"><span>Registros de vereadores</span><strong>{mandates.length}</strong></div>
          <div className="profile-metric"><span>Mandatos marcados ativos</span><strong>{active.length}</strong></div>
          <div className="profile-metric"><span>Registros verificados</span><strong>{verified.length}</strong></div>
        </div>
        <p className="directory-note">A consulta atual encontrou {mandates.length} registros de vereadores na base. Município sem registro significa que a importação ainda não foi concluída; não significa que não existam vereadores.</p>
        <div className="directory-list">
          {grouped.map((municipality) => <article className="profile-record" key={municipality.id}>
            <div><strong>{municipality.name}</strong><p>{municipality.rows.length ? municipality.rows.length + " registro(s) na base" : "Importação e conferência pendentes"}</p></div>
            <span className="directory-status">{municipality.rows.filter((m) => m.verified).length} verificado(s)</span>
          </article>)}
        </div>
      </>}
    </div>

    <div className="directory-empty">
      <strong>Integridade dos dados</strong>
      <p>Os nomes e situações atuais não serão preenchidos por estimativa ou por listas secundárias. Cada registro precisa estar ligado a uma fonte oficial. Quando a Câmara não disponibilizar informação acessível, isso será indicado como limitação de cobertura.</p>
    </div>
  </div></main>;
}
