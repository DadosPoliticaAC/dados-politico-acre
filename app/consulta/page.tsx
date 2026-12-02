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


type InitialMayor = { municipality: string; name: string; party: string };

const initialMayors: InitialMayor[] = [
  { municipality: "Acrelândia", name: "Olavinho Boiadeiro", party: "REPUBLICANOS" },
  { municipality: "Assis Brasil", name: "Jerry Correia", party: "PP" },
  { municipality: "Brasiléia", name: "Carlinhos do Pelado", party: "PP" },
  { municipality: "Bujari", name: "Padeiro", party: "PDT" },
  { municipality: "Capixaba", name: "Manoel Maia", party: "UNIÃO" },
  { municipality: "Cruzeiro do Sul", name: "Zequinha Lima", party: "PP" },
  { municipality: "Epitaciolândia", name: "Delegado Sérgio Lopes", party: "PL" },
  { municipality: "Feijó", name: "Delegado Railson", party: "REPUBLICANOS" },
  { municipality: "Jordão", name: "Naudo Ribeiro", party: "PP" },
  { municipality: "Mâncio Lima", name: "Zé Luiz", party: "PP" },
  { municipality: "Manoel Urbano", name: "Toscano Velozo", party: "PP" },
  { municipality: "Marechal Thaumaturgo", name: "Valdélio Furtado", party: "PP" },
  { municipality: "Plácido de Castro", name: "Camilo da Silva", party: "PP" },
  { municipality: "Porto Acre", name: "Máximo", party: "PP" },
  { municipality: "Porto Walter", name: "César Andrade", party: "PP" },
  { municipality: "Rio Branco", name: "Tião Bocalom", party: "PL" },
  { municipality: "Rodrigues Alves", name: "Salatiel Magalhães", party: "PSD" },
  { municipality: "Santa Rosa do Purus", name: "Tamir Sá", party: "MDB" },
  { municipality: "Sena Madureira", name: "Gerlen Diniz", party: "PP" },
  { municipality: "Senador Guiomard", name: "Rosana Gomes", party: "PP" },
  { municipality: "Tarauacá", name: "Rodrigo Damasceno", party: "PP" },
  { municipality: "Xapuri", name: "Maxsuel Maia", party: "PP" },
];


type InitialStateEntry = { name: string; position: string; party: string; period: string; source: string; sourceLabel: string };

const initialStateEntries: InitialStateEntry[] = [
  { name: "Mailza Assis Cameli", position: "governador", party: "Partido não informado nesta fonte", period: "Exercício atual informado pelo Governo do Acre", source: "https://estado.ac.gov.br/orgao-entidades/governadoria/", sourceLabel: "Governo do Estado do Acre" },
  { name: "Alan Rick", position: "senador", party: "REPUBLICANOS", period: "2023–2031", source: "https://www25.senado.leg.br/web/senadores/por-uf/-/uf/ac", sourceLabel: "Senado Federal" },
  { name: "Marcio Bittar", position: "senador", party: "PL", period: "2019–2027", source: "https://www25.senado.leg.br/web/senadores/por-uf/-/uf/ac", sourceLabel: "Senado Federal" },
  { name: "Sérgio Petecão", position: "senador", party: "PSD", period: "2019–2027", source: "https://www25.senado.leg.br/web/senadores/por-uf/-/uf/ac", sourceLabel: "Senado Federal" },
  { name: "Antônia Lúcia", position: "deputado federal", party: "MDB", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Coronel Ulysses", position: "deputado federal", party: "UNIÃO", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Eduardo Velloso", position: "deputado federal", party: "SOLIDARIEDADE", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Meire Serafim", position: "deputado federal", party: "UNIÃO", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Roberto Duarte", position: "deputado federal", party: "REPUBLICANOS", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Socorro Neri", position: "deputado federal", party: "PP", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Zé Adriano", position: "deputado federal", party: "PP", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Zezinho Barbary", position: "deputado federal", party: "PP", period: "57ª Legislatura · 2023–2027", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceLabel: "Diário da Câmara dos Deputados, 23/10/2026" },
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
        .select("id, position, sphere, municipality_id, party_id, start_date, end_date, status, politicians(id, name, photo_url, biography), municipalities(name), parties(acronym, name)")
        .or("start_date.gte.2024-01-01,end_date.gte.2024-01-01,end_date.is.null")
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

  const filtered = useMemo(() => rows.filter((row) => {
    if (scope === "municipio" && (!row.municipalities?.name || normalize(row.municipalities.name) !== normalize(municipality))) return false;
    return true;
  }), [rows, scope, municipality]);

  return (
    <main className="directory-page">
      <div className="wrap directory-wrap">
        <Link href="/" className="directory-back">← Página inicial</Link>
        <span className="section-kicker">BANCO DE DADOS POLÍTICOS AC</span>
        <h1>Consulta de representantes</h1>
        <p className="directory-intro">Mandatos com início a partir de 2024. Os resultados dependem dos registros efetivamente cadastrados e publicados no banco de dados.</p>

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
        {!loading && !error && filtered.length === 0 && scope === "municipio" && (!office || office === "prefeito") && initialMayors.some((item) => normalize(item.municipality) === normalize(municipality)) ? (
          <div className="politician-grid">
            {initialMayors.filter((item) => normalize(item.municipality) === normalize(municipality)).map((item) => (
              <article className="politician-card" key={item.municipality}>
                <div className="politician-avatar">{politicianPhoto(item.name) ? <img src={politicianPhoto(item.name)!} alt={"Foto oficial de " + item.name} /> : <span>{item.name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>}</div>
                <div className="politician-card-body">
                  <span className="politician-office">Prefeito · Municipal</span>
                  <h2>{item.name}</h2>
                  <p>{item.party} · {item.municipality}</p>
                  <small>Eleição municipal de 2024 · mandato previsto 2025–2028</small>
                  <b>Resultado eleitoral inicial — exercício atual não confirmado</b>
                </div>
              </article>
            ))}
          </div>
        ) : null}
        {!loading && !error && filtered.length === 0 && scope === "estado" && initialStateEntries.some((item) => !office || item.position === office) && (
          <div className="politician-grid">
            {initialStateEntries.filter((item) => !office || item.position === office).map((item) => (
              <article className="politician-card" key={item.position + item.name}>
                <div className="politician-avatar">{politicianPhoto(item.name) ? <img src={politicianPhoto(item.name)!} alt={"Foto oficial de " + item.name} /> : <span>{item.name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>}</div>
                <div className="politician-card-body">
                  <span className="politician-office">{item.position === "governador" ? "Governadora · Estadual" : item.position === "senador" ? "Senador · Federal" : "Deputado federal · Federal"}</span>
                  <h2>{item.name}</h2>
                  <p>{item.party}</p>
                  <small>{item.period}</small>
                  <b><a href={item.source} target="_blank" rel="noreferrer">Conferir fonte: {item.sourceLabel} ↗</a></b>
                </div>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (scope !== "municipio" || (office && office !== "prefeito")) && <div className="directory-empty">
          <strong>Nenhum mandato cadastrado para este filtro.</strong>
          <p>Isso não significa que o cargo esteja vago ou que não existam representantes. Significa apenas que ainda não há registro correspondente na base desta plataforma.</p>
        </div>}
        {!loading && !error && filtered.length > 0 && <>
          <p className="directory-count">{filtered.length} registro(s) encontrado(s)</p>
          <div className="politician-grid">
            {filtered.map((row) => row.politicians && <Link className="politician-card" href={`/politico/${row.politicians.id}`} key={row.id}>
              <div className="politician-avatar">
                {politicianPhoto(row.politicians.name, row.politicians.photo_url) ? <img src={politicianPhoto(row.politicians.name, row.politicians.photo_url)!} alt={"Foto oficial de " + row.politicians.name} /> : <span>{row.politicians.name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>}
              </div>
              <div className="politician-card-body">
                <span className="politician-office">{row.position} · {labels[row.sphere] || row.sphere}</span>
                <h2>{row.politicians.name}</h2>
                <p>{row.parties?.acronym || "Partido não informado"}{row.municipalities?.name ? " · " + row.municipalities.name : ""}</p>
                <small>{row.start_date ? new Date(row.start_date + "T12:00:00").toLocaleDateString("pt-BR") : "Início não informado"} – {row.end_date ? new Date(row.end_date + "T12:00:00").toLocaleDateString("pt-BR") : "Fim não informado"}</small>
                <b>Ver perfil completo →</b>
              </div>
            </Link>)}
          </div>
        </>}
        <p className="directory-note">Os cartões exibidos quando ainda não há cadastro no banco são uma camada inicial de consulta baseada em fontes oficiais: resultado eleitoral do TSE, Governo do Acre, Senado Federal e Diário da Câmara. Eles não substituem o cadastro completo nem confirmam sucessões não documentadas pela fonte indicada. <a href="https://www.tse.jus.br/eleicoes/resultados-eleicoes" target="_blank" rel="noreferrer">TSE — Resultados das Eleições</a>. Dados ausentes não são presumidos nem tratados como zero.</p>
      </div>
    </main>
  );
}
