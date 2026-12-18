"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Expense = {
  id: string;
  description: string;
  sphere: string;
  amount: number;
  reference_date: string;
  source_name: string | null;
  verified: boolean;
  notes: string | null;
  municipalities: { name: string } | null;
};

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function DespesasPage() {
  const [rows, setRows] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [year, setYear] = useState("all");
  const [sphere, setSphere] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data, error } = await supabase.from("public_expenses")
        .select("id,description,sphere,amount,reference_date,source_name,verified,notes,municipalities(name)")
        .gte("reference_date", "2024-01-01").lt("reference_date", "2027-01-01")
        .order("reference_date", { ascending: false }).range(0, 999);
      if (!alive) return;
      if (error) setError(error.message);
      else setRows((data || []) as unknown as Expense[]);
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const years = [...new Set(rows.map(row => row.reference_date.slice(0,4)))].sort((a,b) => b.localeCompare(a));
  const filtered = useMemo(() => {
    const term = normalize(search.trim());
    return rows.filter(row => {
      if (year !== "all" && row.reference_date.slice(0,4) !== year) return false;
      if (sphere !== "all" && row.sphere !== sphere) return false;
      return !term || normalize([row.description,row.notes || "",row.source_name || "",row.municipalities?.name || ""].join(" ")).includes(term);
    });
  }, [rows, year, sphere, search]);

  return (
    <main className="directory-page">
      <div className="directory-wrap wrap">
        <Link href="/" className="directory-back">← O Seringal</Link>
        <span className="section-kicker">EXECUÇÃO ORÇAMENTÁRIA</span>
        <h1>Despesas públicas</h1>
        <p className="directory-intro">Registros de despesas públicas de 2024 a 2026 importados de portais oficiais e documentos de execução orçamentária. Cada valor conserva a etapa informada pela fonte: empenhado, liquidado ou pago. Valores de etapas diferentes não devem ser somados como se fossem despesas distintas.</p>
        <div className="directory-filters">
          <label>ANO
            <select value={year} onChange={event => setYear(event.target.value)}>
              <option value="all">Todos os anos</option>
              {years.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label>ESFERA
            <select value={sphere} onChange={event => setSphere(event.target.value)}>
              <option value="all">Todas</option>
              <option value="state">Estadual</option>
              <option value="municipal">Municipal</option>
              <option value="federal">Federal</option>
            </select>
          </label>
          <label>BUSCAR
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Órgão, município, despesa ou histórico" />
          </label>
        </div>
        <p className="directory-count">{filtered.length.toLocaleString("pt-BR")} registros encontrados · {rows.length.toLocaleString("pt-BR")} cadastrados</p>
        {loading && <p className="directory-state">Carregando despesas…</p>}
        {error && <div className="directory-error">Não foi possível carregar os registros: {error}</div>}
        {!loading && !error && filtered.length === 0 && <div className="directory-empty">Nenhum registro encontrado com os filtros selecionados.</div>}
        {!loading && !error && filtered.map(row => (
          <article className="profile-section" key={row.id}>
            <div className="profile-record">
              <div>
                <span className="section-kicker">{row.sphere === "state" ? "ESTADUAL" : row.sphere === "municipal" ? "MUNICIPAL" : "FEDERAL"} · {new Date(row.reference_date + "T12:00:00").toLocaleDateString("pt-BR")}</span>
                <strong>{row.description}</strong>
                {row.municipalities?.name && <small>Município: {row.municipalities.name}</small>}
                {row.notes && <p>{row.notes}</p>}
                <small>{row.source_name || "Fonte não informada"} · {row.verified ? "Registro conferido" : "Conferência pendente"}</small>
              </div>
              <div className="staff-values"><strong>{money(Number(row.amount))}</strong></div>
            </div>
          </article>
        ))}
        <p className="directory-note">A base ainda está em consolidação. A ausência de um registro não significa ausência de despesa. A classificação de empenho, liquidação e pagamento é mantida no histórico de cada registro para evitar dupla contagem.</p>
      </div>
    </main>
  );
}
