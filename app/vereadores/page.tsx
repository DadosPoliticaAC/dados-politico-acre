"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Municipality = { id: number; name: string };
type Mandate = {
  id: string;
  politician_id: string;
  municipality_id: number | null;
  position: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  verified: boolean;
  source_name: string | null;
  source_url: string | null;
  politicians: { id: string; name: string } | null;
  parties: { acronym: string | null } | null;
};

const statusLabel: Record<string, string> = {
  active: "Em exercício",
  interrupted: "Afastado / mandato interrompido",
  finished: "Mandato encerrado",
  elected: "Eleito — posse pendente",
};
const fmtDate = (value: string | null) =>
  value ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR") : "Não informado";

export default function VereadoresPage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [municipalityFilter, setMunicipalityFilter] = useState("all");
  const [showHistory, setShowHistory] = useState(true);

  useEffect(() => {
    let alive = true;
    async function load() {
      const [municipalityResult, mandateResult] = await Promise.all([
        supabase.from("municipalities").select("id,name").order("name"),
        supabase.from("mandates")
          .select("id,politician_id,municipality_id,position,status,start_date,end_date,verified,source_name,source_url,politicians(id,name),parties(acronym)")
          .eq("sphere", "municipal")
          .ilike("position", "%vereador%")
          .order("start_date", { ascending: false }),
      ]);
      if (!alive) return;
      const failed = municipalityResult.error || mandateResult.error;
      if (failed) setError(failed.message);
      else {
        setMunicipalities((municipalityResult.data || []) as Municipality[]);
        setMandates((mandateResult.data || []) as unknown as Mandate[]);
      }
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const visibleMandates = useMemo(() => mandates.filter((row) =>
    (showHistory || row.status === "active" || row.status === "elected") &&
    (municipalityFilter === "all" || row.municipality_id === Number(municipalityFilter))
  ), [mandates, showHistory, municipalityFilter]);

  const activeCount = mandates.filter((row) => row.status === "active").length;
  const verifiedCount = mandates.filter((row) => row.verified).length;
  const municipalityGroups = municipalities
    .filter((municipality) => municipalityFilter === "all" || municipality.id === Number(municipalityFilter))
    .map((municipality) => ({
      ...municipality,
      rows: visibleMandates
        .filter((row) => row.municipality_id === municipality.id)
        .sort((a, b) => {
          const activeDiff = Number(b.status === "active") - Number(a.status === "active");
          return activeDiff || (a.politicians?.name || "").localeCompare(b.politicians?.name || "", "pt-BR");
        }),
    }))
    .filter((municipality) => municipality.rows.length > 0 || municipalityFilter !== "all");

  return <main className="directory-page"><div className="wrap directory-wrap">
    <Link href="/" className="directory-back">← Página inicial</Link>
    <span className="section-kicker">LEGISLATIVO MUNICIPAL · ACRE</span>
    <h1>Vereadores dos municípios acreanos</h1>
    <p className="directory-intro">A base separa o resultado das eleições de 2024 do exercício efetivo do mandato. Suplentes, licenças e substituições são registrados como períodos próprios, sem apagar o histórico eleitoral.</p>

    {loading && <p className="directory-state">Consultando os registros cadastrados…</p>}
    {error && <p className="directory-error" role="alert">Não foi possível consultar a base: {error}</p>}
    {!loading && !error && <>
      <div className="profile-metrics">
        <div className="profile-metric"><span>Registros de mandatos</span><strong>{mandates.length}</strong></div>
        <div className="profile-metric"><span>Mandatos ativos cadastrados</span><strong>{activeCount}</strong></div>
        <div className="profile-metric"><span>Fontes verificadas</span><strong>{verifiedCount}</strong></div>
        <div className="profile-metric"><span>Municípios cobertos</span><strong>{new Set(mandates.map((row) => row.municipality_id)).size}</strong></div>
      </div>

      <div className="directory-filters">
        <label>MUNICÍPIO
          <select value={municipalityFilter} onChange={(event) => setMunicipalityFilter(event.target.value)}>
            <option value="all">Todos os municípios</option>
            {municipalities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>HISTÓRICO
          <select value={showHistory ? "all" : "current"} onChange={(event) => setShowHistory(event.target.value === "all")}>
            <option value="all">Exibir histórico e suplentes</option>
            <option value="current">Somente mandatos ativos/eleitos</option>
          </select>
        </label>
      </div>

      {municipalityGroups.length === 0 && <div className="directory-empty"><strong>Nenhum registro encontrado.</strong><p>A ausência de registros não significa inexistência de vereadores ou vacância de cadeiras.</p></div>}

      <div className="profile-section">
        {municipalityGroups.map((municipality) => <section key={municipality.id} style={{ marginBottom: 28 }}>
          <h2>{municipality.name}</h2>
          <p className="directory-intro">{municipality.rows.filter((row) => row.status === "active").length} mandato(s) ativo(s) cadastrado(s) · {municipality.rows.length} registro(s) exibido(s).</p>
          {municipality.rows.length === 0
            ? <div className="directory-empty"><strong>Importação pendente.</strong><p>Não há registros de vereadores cadastrados para este município.</p></div>
            : <div className="directory-list">
              {municipality.rows.map((row) => <article className="profile-record" key={row.id}>
                <div>
                  <strong><Link href={row.politicians ? `/politico/${row.politicians.id}` : "#"}>{row.politicians?.name || "Nome não identificado"}</Link></strong>
                  <p>{row.parties?.acronym || "Partido não informado"} · {fmtDate(row.start_date)} a {fmtDate(row.end_date)}</p>
                  <small>{row.source_name || "Fonte não informada"} · {row.verified ? "Fonte conferida" : "Conferência pendente"}</small>
                  {row.source_url && <p><a className="profile-source-note" href={row.source_url} target="_blank" rel="noreferrer">Consultar fonte ↗</a></p>}
                </div>
                <span className="directory-status">{statusLabel[row.status] || row.status}</span>
              </article>)}
            </div>}
        </section>)}
      </div>

      <div className="directory-empty">
        <strong>Critérios de transparência</strong>
        <p>Resultado eleitoral e exercício atual são informações diferentes. A lista de eleitos identifica quem conquistou a cadeira em 2024; o SAPL e os atos oficiais da Câmara confirmam posse, licenças e substituições. Registros sem conferência documental permanecem sinalizados como pendentes.</p>
        <p><a className="profile-source-note" href="https://www.tre-ac.jus.br/eleicoes/eleicoes-2024/resultado-das-eleicoes-municipais-de-2024" target="_blank" rel="noreferrer">Resultados oficiais das Eleições 2024 — TRE-AC ↗</a></p>
      </div>
    </>}
  </div></main>;
}
