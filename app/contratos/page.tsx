"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Contract = {
  id: string;
  sphere: string;
  agency: string;
  contract_number: string | null;
  object: string;
  supplier: string | null;
  contract_value: number | null;
  signed_at: string | null;
  end_date: string | null;
  status: string | null;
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

export default function ContratosPage() {
  const [rows, setRows] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [municipality, setMunicipality] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data, error } = await supabase.from("public_contracts")
        .select("id,sphere,agency,contract_number,object,supplier,contract_value,signed_at,end_date,status,source_name,verified,municipalities(name)")
        .order("signed_at", { ascending: false }).range(0, 999);
      if (!alive) return;
      if (error) setError(error.message);
      else setRows((data || []) as unknown as Contract[]);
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
      return !term || normalize([row.contract_number || "",row.object,row.supplier || "",row.agency,row.status || "",row.municipalities?.name || ""].join(" ")).includes(term);
    });
  }, [rows, municipality, search]);

  return (
    <main className="directory-page">
      <div className="directory-wrap wrap">
        <Link href="/" className="directory-back">← O Seringal</Link>
        <span className="section-kicker">COMPRAS PÚBLICAS</span>
        <h1>Contratos públicos</h1>
        <p className="directory-intro">Contratos cadastrados a partir de registros oficiais. A existência de contrato não comprova, por si só, a execução integral do objeto ou o pagamento do valor contratado.</p>
        <div className="directory-filters">
          <label>MUNICÍPIO
            <select value={municipality} onChange={event => setMunicipality(event.target.value)}>
              <option value="all">Todos os municípios</option>
              {municipalities.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label>BUSCAR
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Número, órgão, fornecedor ou objeto" />
          </label>
        </div>
        <p className="directory-count">{filtered.length.toLocaleString("pt-BR")} contratos encontrados · {rows.length.toLocaleString("pt-BR")} cadastrados</p>
        {loading && <p className="directory-state">Carregando contratos…</p>}
        {error && <div className="directory-error">Não foi possível carregar os registros: {error}</div>}
        {!loading && !error && filtered.length === 0 && <div className="directory-empty">Nenhum contrato encontrado com os filtros selecionados.</div>}
        {!loading && !error && filtered.map(row => (
          <article className="profile-section" key={row.id}>
            <div className="profile-record">
              <div>
                <span className="section-kicker">{row.agency} · {row.contract_number || "Número não informado"}</span>
                <strong>{row.object}</strong>
                <small>Fornecedor: {row.supplier || "Não informado"}</small>
                <small>Município: {row.municipalities?.name || "Abrangência estadual não informada"}</small>
                <small>Assinatura: {dateLabel(row.signed_at)} · Vigência/fim: {dateLabel(row.end_date)}</small>
                <small>Situação: {row.status || "Não informada"}</small>
                <small>{row.source_name || "Fonte não informada"} · {row.verified ? "Registro conferido" : "Conferência pendente"}</small>
              </div>
              <div className="staff-values"><strong>{money(row.contract_value)}</strong></div>
            </div>
          </article>
        ))}
        <p className="directory-note">O valor do contrato é diferente do valor efetivamente pago. A base está em consolidação e não representa a totalidade dos contratos estaduais e municipais de 2024 a 2026.</p>
      </div>
    </main>
  );
}
