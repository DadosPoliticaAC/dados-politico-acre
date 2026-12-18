"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Politician = { id: string; name: string; birth_date: string | null; birth_place: string | null };
type Municipality = { id: number; name: string };
type Party = { id: number; name: string; acronym: string | null };

const input: React.CSSProperties = {
  width: "100%", padding: 11, border: "1px solid #cbd5e1",
  borderRadius: 7, marginTop: 6, marginBottom: 14, boxSizing: "border-box"
};
const button: React.CSSProperties = {
  padding: "12px 18px", border: 0, borderRadius: 7,
  background: "#172554", color: "#fff", fontWeight: 700, cursor: "pointer"
};
const card: React.CSSProperties = {
  border: "1px solid #dbe2ea", borderRadius: 10, padding: 20,
  marginBottom: 22, background: "#fff"
};

export default function CadastrosPage() {
  const [loading, setLoading] = useState(true);
  const [savingPerson, setSavingPerson] = useState(false);
  const [savingMandate, setSavingMandate] = useState(false);
  const [savingBirth, setSavingBirth] = useState(false);
  const [message, setMessage] = useState("");
  const [politicians, setPoliticians] = useState<Politician[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [person, setPerson] = useState({ name: "", photo_url: "", biography: "", birth_date: "", birth_place: "" });
  const [birthEditor, setBirthEditor] = useState({ politician_id: "", birth_date: "", birth_place: "" });
  const [mandate, setMandate] = useState({
    politician_id: "", position: "prefeito", sphere: "municipal",
    municipality_id: "", party_id: "", start_date: "2025-01-01",
    end_date: "2028-12-31", status: "active", source_name: "", source_url: ""
  });

  useEffect(() => { initialize(); }, []);

  async function initialize() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) { window.location.href = "/login"; return; }
    const { data: profile, error } = await supabase.from("profiles")
      .select("role, active").eq("id", data.user.id).single();
    if (error || !profile || profile.role !== "primary" || profile.active !== true) {
      setMessage("Acesso restrito ao administrador principal.");
      setLoading(false);
      return;
    }
    await Promise.all([loadPoliticians(), loadOptions()]);
    setLoading(false);
  }

  async function loadPoliticians() {
    const { data, error } = await supabase.from("politicians")
      .select("id, name, birth_date, birth_place").order("name");
    if (error) setMessage("Erro ao carregar políticos: " + error.message);
    else setPoliticians(data || []);
  }

  async function loadOptions() {
    const [m, p] = await Promise.all([
      supabase.from("municipalities").select("id, name").order("name"),
      supabase.from("parties").select("id, name, acronym").order("name")
    ]);
    if (m.error) setMessage("Erro ao carregar municípios: " + m.error.message);
    else setMunicipalities(m.data || []);
    if (p.error) setMessage("Erro ao carregar partidos: " + p.error.message);
    else setParties(p.data || []);
  }

  async function createPolitician(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingPerson(true);
    setMessage("");
    const payload = {
      name: person.name.trim(),
      photo_url: person.photo_url.trim() || null,
      biography: person.biography.trim() || null,
      birth_date: person.birth_date || null,
      birth_place: person.birth_place.trim() || null
    };
    const { data, error } = await supabase.from("politicians")
      .insert(payload).select("id, name, birth_date, birth_place").single();
    if (error) setMessage("Não foi possível cadastrar: " + error.message);
    else {
      setPoliticians(current => [...current, data].sort((a,b) => a.name.localeCompare(b.name, "pt-BR")));
      setMandate(current => ({ ...current, politician_id: data.id }));
      setPerson({ name: "", photo_url: "", biography: "", birth_date: "", birth_place: "" });
      setMessage("Político cadastrado. Agora vincule o mandato na seção abaixo.");
    }
    setSavingPerson(false);
  }

  async function saveBirthData(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!birthEditor.politician_id) return;
    setSavingBirth(true);
    setMessage("");
    const { error } = await supabase.from("politicians").update({ birth_date: birthEditor.birth_date || null, birth_place: birthEditor.birth_place.trim() || null, updated_at: new Date().toISOString() }).eq("id", birthEditor.politician_id);
    if (error) setMessage("Não foi possível atualizar os dados biográficos: " + error.message);
    else {
      setPoliticians(current => current.map(item => item.id === birthEditor.politician_id ? { ...item, birth_date: birthEditor.birth_date || null, birth_place: birthEditor.birth_place.trim() || null } : item));
      setMessage("Dados de nascimento atualizados. A idade será calculada automaticamente no perfil público.");
    }
    setSavingBirth(false);
  }

  async function createMandate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingMandate(true);
    setMessage("");
    const payload = {
      politician_id: mandate.politician_id,
      position: mandate.position,
      sphere: mandate.sphere,
      municipality_id: mandate.sphere === "municipal" && mandate.municipality_id ? Number(mandate.municipality_id) : null,
      party_id: mandate.party_id ? Number(mandate.party_id) : null,
      start_date: mandate.start_date || null,
      end_date: mandate.end_date || null,
      status: mandate.status,
      source_name: mandate.source_name.trim(),
      source_url: mandate.source_url.trim(),
      source_checked_at: null,
      verified: false
    };
    const { error } = await supabase.from("mandates").insert(payload);
    if (error) setMessage("Não foi possível cadastrar o mandato: " + error.message);
    else setMessage("Mandato cadastrado com sucesso.");
    setSavingMandate(false);
  }

  if (loading) return <main style={{ padding: 28 }}>Verificando acesso e carregando cadastros…</main>;

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 22, color: "#172033", fontFamily: "Arial, sans-serif" }}>
      <a href="/admin" style={{ color: "#1d4ed8" }}>← Voltar ao painel administrativo</a>
      <h1 style={{ marginBottom: 6 }}>Cadastro de políticos e mandatos</h1>
      <p>Cadastre primeiro a pessoa. Em seguida, vincule o mandato correspondente. Não inclua informações sem fonte de conferência.</p>
      {message && <p role="status" style={{ padding: 13, background: "#eff6ff", borderRadius: 7 }}>{message}</p>}

      <section style={card}>
        <h2>1. Cadastrar político</h2>
        <form onSubmit={createPolitician}>
          <label>Nome completo</label>
          <input style={input} required value={person.name} onChange={e => setPerson({ ...person, name: e.target.value })} />
          <label>URL da foto oficial (opcional)</label>
          <input style={input} type="url" value={person.photo_url} onChange={e => setPerson({ ...person, photo_url: e.target.value })} />
          <label>Data de nascimento (opcional)</label>
          <input style={input} type="date" value={person.birth_date} onChange={e => setPerson({ ...person, birth_date: e.target.value })} />
          <label>Local de nascimento / naturalidade (opcional)</label>
          <input style={input} value={person.birth_place} onChange={e => setPerson({ ...person, birth_place: e.target.value })} placeholder="Município - UF" />
          <label>Biografia e histórico político (opcional)</label>
          <textarea style={{ ...input, minHeight: 110 }} value={person.biography} onChange={e => setPerson({ ...person, biography: e.target.value })} />
          <button style={button} disabled={savingPerson}>{savingPerson ? "Salvando…" : "Cadastrar político"}</button>
        </form>
      </section>

      <section style={card}>
        <h2>2. Dados biográficos dos políticos já cadastrados</h2>
        <p>Selecione qualquer perfil para preencher ou corrigir data e local de nascimento. A idade é calculada automaticamente a partir da data.</p>
        <form onSubmit={saveBirthData}>
          <label>Político</label>
          <select style={input} required value={birthEditor.politician_id} onChange={e => { const selected = politicians.find(item => item.id === e.target.value); setBirthEditor({ politician_id: e.target.value, birth_date: selected?.birth_date || "", birth_place: selected?.birth_place || "" }); }}>
            <option value="">Selecione o político</option>
            {politicians.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <label>Data de nascimento</label>
          <input style={input} type="date" value={birthEditor.birth_date} onChange={e => setBirthEditor({ ...birthEditor, birth_date: e.target.value })} />
          <label>Local de nascimento / naturalidade</label>
          <input style={input} value={birthEditor.birth_place} onChange={e => setBirthEditor({ ...birthEditor, birth_place: e.target.value })} placeholder="Município - UF" />
          <button style={button} disabled={savingBirth || !birthEditor.politician_id}>{savingBirth ? "Salvando…" : "Salvar dados biográficos"}</button>
        </form>
      </section>

      <section style={card}>
        <h2>3. Vincular mandato</h2>
        <form onSubmit={createMandate}>
          <label>Político</label>
          <select style={input} required value={mandate.politician_id} onChange={e => setMandate({ ...mandate, politician_id: e.target.value })}>
            <option value="">Selecione o político</option>
            {politicians.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <label>Esfera</label>
          <select style={input} value={mandate.sphere} onChange={e => {
            const sphere = e.target.value;
            setMandate({ ...mandate, sphere, position: sphere === "municipal" ? "prefeito" : sphere === "state" ? "governador" : "deputado federal", municipality_id: "" });
          }}>
            <option value="municipal">Municipal</option>
            <option value="state">Estadual</option>
            <option value="federal">Federal</option>
          </select>
          <label>Cargo</label>
          <select style={input} value={mandate.position} onChange={e => setMandate({ ...mandate, position: e.target.value })}>
            {(mandate.sphere === "municipal"
              ? [{ value: "prefeito", label: "Prefeito" }, { value: "vereador", label: "Vereador" }]
              : mandate.sphere === "state"
              ? [{ value: "governador", label: "Governador" }, { value: "deputado estadual", label: "Deputado estadual" }]
              : [{ value: "deputado federal", label: "Deputado federal" }, { value: "senador", label: "Senador" }]
            ).map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          {mandate.sphere === "municipal" && <>
            <label>Município</label>
            <select style={input} required value={mandate.municipality_id} onChange={e => setMandate({ ...mandate, municipality_id: e.target.value })}>
              <option value="">Selecione o município</option>
              {municipalities.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </>}
          <label>Partido (opcional)</label>
          <select style={input} value={mandate.party_id} onChange={e => setMandate({ ...mandate, party_id: e.target.value })}>
            <option value="">Não informado</option>
            {parties.map(item => <option key={item.id} value={item.id}>{item.acronym || item.name} — {item.name}</option>)}
          </select>
          <label>Início do mandato</label>
          <input style={input} type="date" required value={mandate.start_date} onChange={e => setMandate({ ...mandate, start_date: e.target.value })} />
          <label>Fim previsto do mandato</label>
          <input style={input} type="date" value={mandate.end_date} onChange={e => setMandate({ ...mandate, end_date: e.target.value })} />
          <label>Nome da fonte oficial</label>
          <input style={input} required value={mandate.source_name} onChange={e => setMandate({ ...mandate, source_name: e.target.value })} placeholder="Ex.: Tribunal Regional Eleitoral do Acre" />
          <label>Link direto da fonte</label>
          <input style={input} type="url" required value={mandate.source_url} onChange={e => setMandate({ ...mandate, source_url: e.target.value })} placeholder="https://..." />
          <small style={{ display: "block", color: "#64748b", marginTop: -8, marginBottom: 14 }}>Todo mandato novo entra como não verificado. A conferência deve ser feita antes de marcar o registro como confirmado.</small>
          <label>Situação</label>
          <select style={input} value={mandate.status} onChange={e => setMandate({ ...mandate, status: e.target.value })}>
            <option value="active">Em exercício</option>
            <option value="finished">Encerrado</option>
            <option value="interrupted">Interrompido</option>
            <option value="elected">Eleito(a) — posse futura</option>
          </select>
          <button style={button} disabled={savingMandate || politicians.length === 0}>{savingMandate ? "Salvando…" : "Cadastrar mandato"}</button>
        </form>
      </section>

      <section style={card}>
        <h2>Políticos cadastrados ({politicians.length})</h2>
        {politicians.length === 0 ? <p>Nenhum político cadastrado.</p> : <ul>{politicians.map(item => <li key={item.id}>{item.name}</li>)}</ul>}
        <small>Os registros são exibidos publicamente somente quando vinculados a mandatos consultáveis na plataforma.</small>
      </section>
    </main>
  );
}
