"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Amendment = {
  id: string;
  politician_id: string;
  reference_year: number;
  amendment_number: string;
  beneficiary: string;
  municipality: string | null;
  object: string;
  justification: string | null;
  custeio_amount: number | null;
  investment_amount: number | null;
  total_amount: number;
  paid_amount: number | null;
  conceding_agency: string | null;
  status: string;
  source_agency: string | null;
  verified: boolean;
  politicians: { id: string; name: string } | null;
};

function money(value: number | null) {
  return value === null
    ? "Não informado"
    : value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function EmendasPage() {
  const [rows, setRows] = useState<Amendment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [year, setYear] = useState("all");
  const [municipality, setMunicipality] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data, error } = await supabase
        .from("parliamentary_amendments")
        .select("id,politician_id,reference_year,amendment_number,beneficiary,municipality,object,justification,custeio_amount,investment_amount,total_amount,paid_amount,conceding_agency,status,source_agency,verified,politicians(id,name)")
        .order("reference_year", { ascending: false })
        .order("amendment_number", { ascending: true })
        .range(0, 999);
      if (!alive) return;
      if (error) setError(error.message);
      else setRows((data || []) as unknown as Amendment[]);
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const municipalities = useMemo(
    () => [...new Set(rows.map(row => row.municipality).filter((value): value is string => Boolean(value)))].sort((a,b) => a.localeCompare(b, "pt-BR")),
    [rows]
  );
  const filtered = useMemo(() => {
    const term = normalize(search.trim());
    return rows.filter(row => {
      if (year !== "all" && String(row.reference_year) !== year) return false;
      if (municipality !== "all" && row.municipality !== municipality) return false;
      if (!term) return true;
      return normalize([
        row.amendment_number, row.beneficiary, row.municipality || "",
        row.object, row.justification || "", row.conceding_agency || "",
        row.politicians?.name || ""
      ].join(" ")).includes(term);
    });
  }, [rows, year, municipality, search]);

  const filteredTotal = filtered.reduce((sum, row) => sum + Number(row.total_amount || 0), 0);
  const years = [...new Set(rows.map(row => row.reference_year))].sort((a,b) => b-a);

  return (
    <main className="directory-page">
      <div className="directory-wrap wrap">
        <Link href="/" className="directory-back">← O Seringal</Link>
        <span className="section-kicker">TRANSPARÊNCIA ORÇAMENTÁRIA</span>
        <h1>Emendas parlamentares</h1>
        <p className="directory-intro">
          Registros de emendas estaduais publicados em editais e anexos oficiais. O valor indicado é o valor previsto/publicado no documento; não comprova, por si só, empenho, transferência, liquidação ou pagamento.
        </p>
        <div className="directory-filters">
          <label>ANO
            <select value={year} onChange={event => setYear(event.target.value)}>
              <option value="all">Todos os anos</option>
              {years.map(value => <option key={value} value={String(value)}>{value}</option>)}
            </select>
          </label>
          <label>MUNICÍPIO
            <select value={municipality} onChange={event => setMunicipality(event.target.value)}>
              <option value="all">Todos os municípios</option>
              {municipalities.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label>BUSCAR
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Parlamentar, entidade, objeto ou número" />
          </label>
        </div>
        <div className="profile-metric-grid">
          <article className="profile-metric"><span>Registros encontrados</span><strong>{filtered.length.toLocaleString("pt-BR")}</strong><small>De {rows.length.toLocaleString("pt-BR")} registros cadastrados</small></article>
          <article className="profile-metric"><span>Valor total dos registros filtrados</span><strong>{money(filteredTotal)}</strong><small>Valor publicado em edital, não valor pago</small></article>
          <article className="profile-metric"><span>Parlamentares identificados</span><strong>{new Set(filtered.map(row => row.politician_id)).size}</strong><small>Com ao menos um registro nesta seleção</small></article>
        </div>
        {loading && <p className="directory-state">Carregando registros públicos…</p>}
        {error && <div className="directory-error">Não foi possível carregar os registros: {error}</div>}
        {!loading && !error && filtered.length === 0 && <div className="directory-empty">Nenhuma emenda encontrada com os filtros selecionados.</div>}
        {!loading && !error && filtered.map(row => (
          <article className="profile-section" key={row.id}>
            <div className="profile-record">
              <div>
                <span className="section-kicker">EMENDA {row.amendment_number} · {row.reference_year}</span>
                <strong>{row.beneficiary}</strong>
                <p>{row.object}</p>
                {row.justification && <small>Justificativa: {row.justification}</small>}
                <small>Parlamentar: {row.politicians?.name || "Não identificado"}</small>
                <small>Município: {row.municipality || "Abrangência estadual não especificada"} · Órgão: {row.conceding_agency || "Não informado"}</small>
                <small>{row.status}</small>
                <small>{row.verified ? "Registro conferido na fonte documental" : "Conferência pendente"}</small>
                {row.politicians?.id && <Link className="profile-source" href={`/politico/${row.politicians.id}`}>Ver perfil parlamentar</Link>}
              </div>
              <div className="staff-values">
                <strong>Total: {money(row.total_amount)}</strong>
                <small>Custeio: {money(row.custeio_amount)}</small>
                <small>Investimento: {money(row.investment_amount)}</small>
                <b>Pago: {money(row.paid_amount)}</b>
              </div>
            </div>
          </article>
        ))}
        <p className="directory-note">
          A divisão entre custeio e investimento só é exibida quando a fonte identifica essas categorias expressamente. Quando o documento apresenta apenas parcelas ou valores sem classificação, o detalhamento permanece como não informado. O valor pago permanece não informado até existir comprovante de execução financeira.
        </p>
      </div>
    </main>
  );
}
