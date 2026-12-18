"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type ElectionResult = {
  id: string;
  office: string;
  candidate_name: string;
  party_acronym: string | null;
  votes: number | null;
  result: string;
  politician_id: string | null;
  politicians: { id: string; name: string } | null;
};
function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function Eleicoes2026Page() {
  const [rows, setRows] = useState<ElectionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [office, setOffice] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data, error } = await supabase.from("public_election_results")
        .select("id,office,candidate_name,party_acronym,votes,result,politician_id,politicians(id,name)")
        .eq("election_year", 2026).is("municipality_id", null)
        .order("office", { ascending: true }).order("votes", { ascending: false })
        .range(0, 999);
      if (!alive) return;
      if (error) setError(error.message);
      else setRows((data || []) as unknown as ElectionResult[]);
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(() => {
    const term = normalize(search.trim());
    return rows.filter(row => {
      if (office !== "all" && row.office !== office) return false;
      return !term || normalize([row.candidate_name,row.party_acronym || "",row.office].join(" ")).includes(term);
    });
  }, [rows, office, search]);

  return (
    <main className="directory-page">
      <div className="directory-wrap wrap">
        <Link href="/" className="directory-back">← O Seringal</Link>
        <span className="section-kicker">ELEIÇÕES GERAIS</span>
        <h1>Eleitos nas eleições gerais de 2026</h1>
        <p className="directory-intro">Relação dos 35 eleitos no Acre para o governo estadual, Senado, Câmara dos Deputados e Assembleia Legislativa. A votação nominal e a situação eleitoral foram registradas conforme a totalização oficial proclamada pelo TRE-AC. A página apresenta os eleitos, não a lista completa de candidatos não eleitos. Os mandatos correspondentes começam em 2027, salvo a sucessão do governo estadual já registrada no perfil de Mailza Assis.</p>
        <div className="directory-filters">
          <label>CARGO
            <select value={office} onChange={event => setOffice(event.target.value)}>
              <option value="all">Todos os cargos</option>
              <option value="Governador">Governador</option>
              <option value="Senador">Senadores</option>
              <option value="Deputado Federal">Deputados federais</option>
              <option value="Deputado Estadual">Deputados estaduais</option>
            </select>
          </label>
          <label>BUSCAR
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Nome do candidato ou partido" />
          </label>
        </div>
        <div className="profile-metric-grid">
          <article className="profile-metric"><span>Eleitos cadastrados</span><strong>{filtered.length.toLocaleString("pt-BR")}</strong><small>De {rows.length.toLocaleString("pt-BR")} resultados</small></article>
          <article className="profile-metric"><span>Cargos</span><strong>{new Set(filtered.map(row => row.office)).size}</strong><small>Esferas estadual e federal</small></article>
          <article className="profile-metric"><span>Partidos</span><strong>{new Set(filtered.map(row => row.party_acronym).filter(Boolean)).size}</strong><small>Siglas das candidaturas de 2026</small></article>
        </div>
        {loading && <p className="directory-state">Carregando resultados eleitorais…</p>}
        {error && <div className="directory-error">Não foi possível carregar os resultados: {error}</div>}
        {!loading && !error && filtered.length === 0 && <div className="directory-empty">Nenhum resultado encontrado com os filtros selecionados.</div>}
        {!loading && !error && filtered.map(row => (
          <article className="profile-section" key={row.id}>
            <div className="profile-record">
              <div>
                <span className="section-kicker">{row.office} · Acre</span>
                <strong>{row.candidate_name}</strong>
                <small>Partido: {row.party_acronym || "Não informado"}</small>
                <small>Situação: {row.result}</small>
                {row.politicians?.id ? <Link className="profile-source" href={`/politico/${row.politicians.id}`}>Ver perfil no O seringal</Link> : <small>Perfil individual ainda não vinculado</small>}
              </div>
              <div className="staff-values"><strong>{row.votes?.toLocaleString("pt-BR") || "Votos não informados"}</strong><small>Votos nominais</small></div>
            </div>
          </article>
        ))}
        <p className="directory-note">A eleição de governador foi decidida em segundo turno. Os dois senadores e os deputados eleitos iniciam seus novos mandatos em 2027. A situação jurídica de candidaturas sub judice e eventuais retotalizações deve ser acompanhada pelos atos oficiais do TRE-AC.</p>
      </div>
    </main>
  );
}
