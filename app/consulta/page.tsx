"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { politicianPhoto } from "@/lib/politician-photos";

type MandateRow = {
  id: string;
  position: string;
  sphere: string;
  municipality_id: number | null;
  party_id: number | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  source_name: string | null;
  source_url: string | null;
  source_checked_at: string | null;
  verified: boolean;
  politicians: { id: string; name: string; photo_url: string | null; biography: string | null } | null;
  municipalities: { name: string } | null;
  parties: { acronym: string; name: string } | null;
};

const municipalities = [
  "Acrelândia", "Assis Brasil", "Brasiléia", "Bujari", "Capixaba",
  "Cruzeiro do Sul", "Epitaciolândia", "Feijó", "Jordão", "Mâncio Lima",
  "Manoel Urbano", "Marechal Thaumaturgo", "Plácido de Castro", "Porto Acre",
  "Porto Walter", "Rio Branco", "Rodrigues Alves", "Santa Rosa do Purus",
  "Sena Madureira", "Senador Guiomard", "Tarauacá", "Xapuri"
];



const labels: Record<string, string> = {
  municipal: "Municipal", state: "Estadual", federal: "Federal",
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function ConsultaPage() {
  const [rows, setRows] = useState<MandateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scope, setScope] = useState("municipio");
  const [municipality, setMunicipality] = useState("Rio Branco");
  const [office, setOffice] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedScope = params.get("scope");
    const requestedMunicipality = params.get("municipio");
    const requestedOffice = params.get("office");
    if (requestedScope === "estado" || requestedScope === "municipio") setScope(requestedScope);
    if (requestedMunicipality && municipalities.includes(requestedMunicipality)) setMunicipality(requestedMunicipality);
    if (requestedOffice) setOffice(requestedOffice);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      let query = supabase
        .from("mandates")
        .select("id, position, sphere, municipality_id, party_id, start_date, end_date, status, source_name, source_url, source_checked_at, verified, politicians(id, name, photo_url, biography), municipalities(name), parties(acronym, name)")
        .lte("start_date", "2026-12-31")
        .or("end_date.gte.2024-01-01,end_date.is.null")
        .order("position", { ascending: true });
      if (scope === "municipio") query = query.eq("sphere", "municipal");
      else query = query.in("sphere", ["state", "federal"]);
      if (office) query = query.ilike("position", `%${office}%`);
      const { data, error: queryError } = await query;
      if (!active) return;
      if (queryError) setError("Não foi possível carregar os mandatos: " + queryError.message);
      else setRows((data || []) as unknown as MandateRow[]);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [scope, office]);

  const filtered = useMemo(() => rows
    .filter((row) => {
      if (scope === "municipio" && (!row.municipalities?.name || normalize(row.municipalities.name) !== normalize(municipality))) return false;
      return true;
    })
    .sort((a, b) => {
      const priority = (status: string) => status === "active" || status === "elected" ? 0 : 1;
      return priority(a.status) - priority(b.status) ||
        (a.politicians?.name || "").localeCompare(b.politicians?.name || "", "pt-BR");
    }), [rows, scope, municipality]);

  return (
    <main className="directory-page">
      <div className="wrap directory-wrap">
        <Link href="/" className="directory-back">← Página inicial</Link>
        <span className="section-kicker">BANCO DE DADOS POLÍTICOS AC</span>
        <h1>Consulta de representantes</h1>
        <p className="directory-intro">Mandatos com início até 31 de dezembro de 2026 e vigência em algum momento desde 2024. Os resultados dependem dos registros efetivamente cadastrados e publicados no banco de dados.</p>

        <div className="directory-filters">
          <label>ESFERA
            <select value={scope} onChange={(e) => { setScope(e.target.value); setOffice(""); }}>
              <option value="municipio">Município</option>
              <option value="estado">Estado e representação federal</option>
            </select>
          </label>
          {scope === "municipio" && <label>MUNICÍPIO
            <select value={municipality} onChange={(e) => setMunicipality(e.target.value)}>
              {municipalities.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>}
          <label>CARGO / INSTITUIÇÃO
            <select value={office} onChange={(e) => setOffice(e.target.value)}>
              <option value="">Todos os cargos</option>
              {scope === "municipio" ? <>
                <option value="prefeito">Prefeito</option>
                <option value="vereador">Vereador</option>
              </> : <>
                <option value="governador">Governador</option>
                <option value="deputado estadual">Deputado estadual</option>
                <option value="deputado federal">Deputado federal</option>
                <option value="senador">Senador</option>
              </>}
            </select>
          </label>
        </div>

        {loading && <p className="directory-state">Carregando registros...</p>}
        {error && <p className="directory-error">{error}</p>}
        {!loading && !error && filtered.length === 0 && <div className="directory-empty">
          <strong>Nenhum mandato cadastrado para este filtro.</strong>
          <p>Isso não significa que o cargo esteja vago ou que não existam representantes. Significa apenas que ainda não há registro correspondente na base desta plataforma.</p>
        </div>}
        {!loading && !error && filtered.length > 0 && <>
          <p className="directory-count">{filtered.length} registro(s) encontrado(s)</p>
          <div className="politician-grid">
            {filtered.map((row) => row.politicians && <article className="politician-card" key={row.id}>
              <div className="politician-avatar">
                {politicianPhoto(row.politicians.name, row.politicians.photo_url) ? <img src={politicianPhoto(row.politicians.name, row.politicians.photo_url)!} alt={"Foto oficial de " + row.politicians.name} /> : <span>{row.politicians.name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>}
              </div>
              <div className="politician-card-body">
                <span className="politician-office">{row.position} · {labels[row.sphere] || row.sphere}</span>
                <h2><Link href={`/politico/${row.politicians.id}`}>{row.politicians.name}</Link></h2>
                <p>{row.parties?.acronym || "Partido não informado"}{row.municipalities?.name ? " · " + row.municipalities.name : ""}</p>
                <small>{row.start_date ? new Date(row.start_date + "T12:00:00").toLocaleDateString("pt-BR") : "Início não informado"} – {row.end_date ? new Date(row.end_date + "T12:00:00").toLocaleDateString("pt-BR") : "Fim não informado"}</small>
                <b><Link href={`/politico/${row.politicians.id}`}>Ver perfil completo →</Link></b>
                <small>{row.status === "elected" ? "Eleito(a) · posse pendente" : row.status === "finished" ? "Mandato encerrado" : row.status === "interrupted" ? "Mandato interrompido" : "Em exercício"}</small>
                <small>{row.verified ? "Fonte conferida" : "Fonte cadastrada · conferência pendente"}</small>
                {row.source_url && <small className="profile-source-note"></small>}
              </div>
            </article>)}
          </div>
        </>}
        <p className="directory-note">A consulta exibe exclusivamente mandatos cadastrados na base de dados. A ausência de um registro não significa que o cargo esteja vago ou que não exista representante. Dados ausentes não são presumidos nem tratados como zero.</p>
      </div>
    </main>
  );
}
