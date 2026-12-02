"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Entry = {
  name: string;
  position: string;
  sphere: "state" | "federal";
  party: string | null;
  start: string;
  end: string;
  source: string;
  sourceName: string;
};

const entries: Entry[] = [
  { name: "Mailza Assis Cameli", position: "governador", sphere: "state", party: null, start: "2026-04-02", end: "2027-01-05", source: "https://estado.ac.gov.br/orgao-entidades/governadoria/", sourceName: "Governo do Estado do Acre" },
  { name: "Alan Rick", position: "senador", sphere: "federal", party: "REPUBLICANOS", start: "2023-02-01", end: "2031-01-31", source: "https://www25.senado.leg.br/web/senadores/por-uf/-/uf/ac", sourceName: "Senado Federal" },
  { name: "Marcio Bittar", position: "senador", sphere: "federal", party: "PL", start: "2019-02-01", end: "2027-01-31", source: "https://www25.senado.leg.br/web/senadores/por-uf/-/uf/ac", sourceName: "Senado Federal" },
  { name: "Sérgio Petecão", position: "senador", sphere: "federal", party: "PSD", start: "2019-02-01", end: "2027-01-31", source: "https://www25.senado.leg.br/web/senadores/por-uf/-/uf/ac", sourceName: "Senado Federal" },
  { name: "Antônia Lúcia", position: "deputado federal", sphere: "federal", party: "MDB", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Coronel Ulysses", position: "deputado federal", sphere: "federal", party: "UNIÃO", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Eduardo Velloso", position: "deputado federal", sphere: "federal", party: "SOLIDARIEDADE", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Meire Serafim", position: "deputado federal", sphere: "federal", party: "UNIÃO", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Roberto Duarte", position: "deputado federal", sphere: "federal", party: "REPUBLICANOS", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Socorro Neri", position: "deputado federal", sphere: "federal", party: "PP", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Zé Adriano", position: "deputado federal", sphere: "federal", party: "PP", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
  { name: "Zezinho Barbary", position: "deputado federal", sphere: "federal", party: "PP", start: "2023-02-01", end: "2027-01-31", source: "https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36", sourceName: "Diário da Câmara dos Deputados, 23/10/2026" },
];

const norm = (value: string) => value.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().trim();

export default function ImportacaoInicialPage() {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("Verificando administrador principal...");
  const [details, setDetails] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { window.location.href = "/login"; return; }
      const { data: profile, error } = await supabase.from("profiles").select("role, active").eq("id", data.user.id).single();
      const ok = !error && profile?.role === "primary" && profile?.active === true;
      setAllowed(Boolean(ok));
      setMessage(ok ? "Acesso autorizado. A importação é idempotente: registros já existentes não serão duplicados." : "Acesso restrito ao administrador principal.");
      setChecking(false);
    })();
  }, []);

  async function importEntries() {
    setRunning(true);
    setDetails([]);
    const log: string[] = [];
    try {
      const [{ data: people, error: peopleError }, { data: parties, error: partiesError }] = await Promise.all([
        supabase.from("politicians").select("id, name"),
        supabase.from("parties").select("id, name, acronym")
      ]);
      if (peopleError) throw peopleError;
      if (partiesError) throw partiesError;
      const known = new Map<string, string>((people || []).map((p: { id: string; name: string }) => [norm(p.name), p.id] as [string, string]));
      for (const entry of entries) {
        let politicianId = known.get(norm(entry.name));
        if (!politicianId) {
          const { data, error } = await supabase.from("politicians").insert({
            name: entry.name,
            biography: "Registro inicial de representação pública. Fonte de conferência: " + entry.sourceName + " — " + entry.source
          }).select("id").single();
          if (error) { log.push(entry.name + ": erro ao criar pessoa — " + error.message); continue; }
          const createdId: string | undefined = data?.id;
          if (!createdId) { log.push(entry.name + ": pessoa criada sem retorno de identificador; mandato não importado."); continue; }
          politicianId = createdId;
          known.set(norm(entry.name), createdId);
        }
        const party = entry.party ? (parties || []).find((p: { id: string; name: string; acronym: string | null }) => norm(p.acronym || p.name) === norm(entry.party as string)) : null;
        const { data: existing, error: mandateError } = await supabase.from("mandates").select("id")
          .eq("politician_id", politicianId).eq("position", entry.position).eq("sphere", entry.sphere)
          .eq("start_date", entry.start).limit(1);
        if (mandateError) { log.push(entry.name + ": erro ao consultar mandato — " + mandateError.message); continue; }
        if (existing && existing.length) { log.push(entry.name + ": já cadastrado; mantido sem duplicação."); continue; }
        const { error } = await supabase.from("mandates").insert({
          politician_id: politicianId,
          position: entry.position,
          sphere: entry.sphere,
          municipality_id: null,
          party_id: party?.id ?? null,
          start_date: entry.start,
          end_date: entry.end,
          status: "active"
        });
        if (error) log.push(entry.name + ": pessoa localizada, mas mandato não foi gravado — " + error.message);
        else log.push(entry.name + ": mandato importado" + (entry.party && !party ? " (partido sem correspondência no cadastro)" : "") + ".");
      }
      setDetails(log);
      setMessage("Importação concluída. Confira os avisos abaixo e a consulta pública.");
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : "erro desconhecido";
      setMessage("A importação foi interrompida: " + reason);
      setDetails(log);
    } finally {
      setRunning(false);
    }
  }

  if (checking) return <main style={{ padding: 28 }}>Verificando acesso...</main>;
  return <main style={{ maxWidth: 900, margin: "0 auto", padding: 24, color: "#172033" }}>
    <a href="/admin">← Painel administrativo</a>
    <h1>Importação inicial de representantes</h1>
    <p>Importa para o banco os representantes estaduais e federais desta primeira etapa. A rotina verifica pessoas e mandatos existentes para evitar duplicações.</p>
    <p><strong>Base desta carga:</strong> 1 governadora, 3 senadores e 8 deputados federais. Os registros mantêm os períodos de mandato e não incluem dados pessoais sensíveis.</p>
    <p>Fontes: <a href="https://estado.ac.gov.br/orgao-entidades/governadoria/" target="_blank" rel="noreferrer">Governo do Acre</a>, <a href="https://www25.senado.leg.br/web/senadores/por-uf/-/uf/ac" target="_blank" rel="noreferrer">Senado Federal</a> e <a href="https://imagem.camara.leg.br/Imagem/d/pdf/DCD0020261023001850000.PDF#page=36" target="_blank" rel="noreferrer">Diário da Câmara (23/10/2026)</a>.</p>
    <div style={{ background: "#f1f5f9", padding: 16, borderRadius: 8, margin: "18px 0" }}>{message}</div>
    <button disabled={!allowed || running} onClick={importEntries} style={{ padding: "12px 18px", border: 0, borderRadius: 7, background: "#166534", color: "white", fontWeight: 700, cursor: "pointer" }}>{running ? "Importando..." : "Importar representantes para o banco"}</button>
    {details.length > 0 && <section><h2>Relatório da importação</h2><ul>{details.map((item, i) => <li key={i}>{item}</li>)}</ul></section>}
    <h2>Registros incluídos nesta etapa</h2>
    <ol>{entries.map(e => <li key={e.name}>{e.name} — {e.position} — {e.party || "partido não informado"}</li>)}</ol>
    <p><strong>Observação:</strong> os mandatos de deputados estaduais em exercício e os mandatos municipais ainda serão carregados em etapas separadas, após conferência de sucessões e suplências. Os eleitos em 2026 para a legislatura 2027–2031 não são apresentados como titulares atuais.</p>
  </main>;
}
