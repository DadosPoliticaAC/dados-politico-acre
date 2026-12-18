"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type ElectionResult = {
  id: string;
  election_year: number;
  office: string;
  candidate_name: string;
  party_acronym: string | null;
  votes: number | null;
  result: string;
  politician_id: string | null;
  municipalities: { name: string } | null;
  politicians: { id: string; name: string } | null;
};
function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function Eleicoes2024Page() {
  const [rows, setRows] = useState<ElectionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [municipality, setMunicipality] = useState("all");
  const [office, setOffice] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data, error } = await supabase.from("public_election_results")
        .select("id,election_year,office,candidate_name,party_acronym,votes,result,politician_id,municipalities(name),politicians(id,name)")
        .eq("election_year", 2024).in("office", ["Prefeito", "Vereador"])
        .order("municipality_id", { ascending: true }).order("votes", { ascending: false })
        .range(0, 999);
      if (!alive) return;
      if (error) setError(error.message);
      else setRows((data || []) as unknown as ElectionResult[]);
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const municipalities = [...new Set(rows.map(row => row.municipalities?.name).filter((value): value is string => Boolean(value)))].sort((a,b) => a.localeCompare(b,"pt-BR"));
  const filtered = useMemo(() => {
    const term = normalize(search.trim());
    return rows.filter(row => {
      if (municipality !== "all" && row.municipalities?.name !== municipality) return false;
      if (office !== "all" && row.office !== office) return false;
      return !term || normalize([row.candidate_name,row.party_acronym || "",row.municipalities?.name || ""].join(" ")).includes(term);
    });
  }, [rows, municipality, office, search]);

  return (
    <main className="directory-page">
      <div className="directory-wrap wrap">
        <Link href="/" className="directory-back">← O Seringal</Link>
        <span className="section-kicker">ELEIÇÕES MUNICIPAIS</span>
        <h1>Resultados municipais de 2024</h1>
        <p className="directory-intro">Relação dos 22 prefeitos e 241 vereadores eleitos nos 22 municípios do Acre em 2024, com partido da candidatura e votação nominal. O resultado eleitoral registra a eleição, não comprova que o candidato permaneceu no exercício durante todo o mandato. Substituições e suplências são acompanhadas separadamente nos mandatos.</p>
        <div className="directory-filters">
          <label>CARGO
            <select value={office} onChange={event => setOffice(event.target.value)}>
              <option value="all">Todos os cargos</option>
              <option value="Prefeito">Prefeitos</option>
              <option value="Vereador">Vereadores</option>
            </select>
          </label>
          <label>MUNICÍPIO
            <select value={municipality} onChange={event => setMunicipality(event.target.value)}>
              <option value="all">Todos os municípios</option>
              {municipalities.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label>BUSCAR
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Nome do candidato ou partido" />
          </label>
        </div>
        <div className="profile-metric-grid">
          <article className="profile-metric"><span>Eleitos cadastrados</span><strong>{filtered.length.toLocaleString("pt-BR")}</strong><small>De {rows.length.toLocaleString("pt-BR")} eleitos registrados</small></article>
          <article className="profile-metric"><span>Municípios</span><strong>{new Set(filtered.map(row => row.municipalities?.name)).size}</strong><small>Municípios abrangidos</small></article>
          <article className="profile-metric"><span>Partidos</span><strong>{new Set(filtered.map(row => row.party_acronym).filter(Boolean)).size}</strong><small>Siglas das candidaturas de 2024</small></article>
        </div>
        {loading && <p className="directory-state">Carregando resultados eleitorais…</p>}
        {error && <div className="directory-error">Não foi possível carregar os resultados: {error}</div>}
        {!loading && !error && filtered.length === 0 && <div className="directory-empty">Nenhum resultado encontrado com os filtros selecionados.</div>}
        {!loading && !error && filtered.map(row => (
          <article className="profile-section" key={row.id}>
            <div className="profile-record">
              <div>
                <span className="section-kicker">{row.office} · {row.municipalities?.name || "Município não identificado"}</span>
                <strong>{row.candidate_name}</strong>
                <small>Partido em 2024: {row.party_acronym || "Não informado"}</small>
                {row.politicians?.id ? <Link className="profile-source" href={`/politico/${row.politicians.id}`}>Ver perfil no O seringal</Link> : <small>Perfil individual ainda não vinculado</small>}
              </div>
              <div className="staff-values">
                <strong>{row.votes === null ? "Votos não informados" : row.votes.toLocaleString("pt-BR") + " votos"}</strong>
                <small>{row.office === "Prefeito" ? "Eleito prefeito em 2024" : "Eleito vereador em 2024"}</small>
              </div>
            </div>
          </article>
        ))}
        <p className="directory-note">Fonte eleitoral: dados do Tribunal Superior Eleitoral (TSE), organizados por município. O partido exibido é o da candidatura em 2024. O perfil individual é vinculado somente quando há correspondência confirmada na base de políticos do O seringal.</p>
      </div>
    </main>
  );
}
