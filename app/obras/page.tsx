"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Project = {
  id: string;
  sphere: string;
  agency: string;
  name: string;
  description: string | null;
  category: string | null;
  status: string | null;
  planned_amount: number | null;
  executed_amount: number | null;
  start_date: string | null;
  expected_end_date: string | null;
  source_name: string | null;
  verified: boolean;
  municipalities: { name: string } | null;
};
function money(value: number | null) {
  return value === null ? "Não informado" : value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function dateLabel(value: string | null) {
  return value ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR") : "Não informado";
}
function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function ObrasPage() {
  const [rows, setRows] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [municipality, setMunicipality] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data, error } = await supabase.from("public_projects")
        .select("id,sphere,agency,name,description,category,status,planned_amount,executed_amount,start_date,expected_end_date,source_name,verified,municipalities(name)")
        .order("expected_end_date", { ascending: false }).range(0, 999);
      if (!alive) return;
      if (error) setError(error.message);
      else setRows((data || []) as unknown as Project[]);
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
      return !term || normalize([row.name,row.description || "",row.agency,row.category || "",row.status || "",row.municipalities?.name || ""].join(" ")).includes(term);
    });
  }, [rows, municipality, search]);

  return (
    <main className="directory-page">
      <div className="directory-wrap wrap">
        <Link href="/" className="directory-back">← O Seringal</Link>
        <span className="section-kicker">OBRAS E INVESTIMENTOS</span>
        <h1>Obras públicas</h1>
        <p className="directory-intro">Projetos e obras cadastrados a partir de painéis oficiais e relatórios de gestão. Valores planejados e executados são apresentados separadamente; prazos publicados não são tratados como comprovação de conclusão física.</p>
        <div className="directory-filters">
          <label>MUNICÍPIO
            <select value={municipality} onChange={event => setMunicipality(event.target.value)}>
              <option value="all">Todos os municípios</option>
              {municipalities.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label>BUSCAR
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Obra, órgão, categoria ou situação" />
          </label>
        </div>
        <p className="directory-count">{filtered.length.toLocaleString("pt-BR")} obras/projetos encontrados · {rows.length.toLocaleString("pt-BR")} cadastrados</p>
        {loading && <p className="directory-state">Carregando obras públicas…</p>}
        {error && <div className="directory-error">Não foi possível carregar os registros: {error}</div>}
        {!loading && !error && filtered.length === 0 && <div className="directory-empty">Nenhuma obra encontrada com os filtros selecionados.</div>}
        {!loading && !error && filtered.map(row => (
          <article className="profile-section" key={row.id}>
            <div className="profile-record">
              <div>
                <span className="section-kicker">{row.category || "OBRA/PROJETO"} · {row.municipalities?.name || "Abrangência estadual"}</span>
                <strong>{row.name}</strong>
                {row.description && <p>{row.description}</p>}
                <small>Órgão responsável: {row.agency}</small>
                <small>Situação registrada: {row.status || "Não informada"}</small>
                <small>Início: {dateLabel(row.start_date)} · Prazo indicado: {dateLabel(row.expected_end_date)}</small>
                <small>{row.source_name || "Fonte não informada"} · {row.verified ? "Registro conferido" : "Conferência pendente"}</small>
              </div>
              <div className="staff-values">
                <strong>Previsto: {money(row.planned_amount)}</strong>
                <small>Executado/pago: {money(row.executed_amount)}</small>
              </div>
            </div>
          </article>
        ))}
        <p className="directory-note">A data prevista de entrega não equivale a atestado de recebimento definitivo. Valores ausentes permanecem como não informados. A base ainda não representa a totalidade das obras do Estado e dos municípios.</p>
      </div>
    </main>
  );
}
