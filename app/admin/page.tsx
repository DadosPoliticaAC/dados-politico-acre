
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Politician = {
  id: string;
  name: string;
  photo_url: string | null;
  biography: string | null;
  birth_date: string | null;
};

type Party = {
  id: number;
  name: string;
  acronym: string;
};

type Municipality = {
  id: number;
  name: string;
};

type Mandate = {
  id: string;
  politician_id: string;
  position: string;
  sphere: string;
  municipality_id: number | null;
  party_id: number | null;
  start_date: string;
  end_date: string | null;
  status: string;
  politician: { name: string } | null;
  party: { name: string; acronym: string } | null;
  municipality: { name: string } | null;
};

export default function AdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [politicians, setPoliticians] = useState<Politician[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [mandates, setMandates] = useState<Mandate[]>([]);

  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState("");
  const [biografia, setBiografia] = useState("");
  const [aniversario, setAniversario] = useState("");

  const [politicianId, setPoliticianId] = useState("");
  const [position, setPosition] = useState("");
  const [sphere, setSphere] = useState("municipal");
  const [municipalityId, setMunicipalityId] = useState("");
  const [partyId, setPartyId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("active");

  async function loadPoliticians() {
    const { data, error } = await supabase
      .from("politicians")
      .select("*")
      .order("name");

    if (!error) setPoliticians(data || []);
  }

  async function loadReferenceData() {
    const [partyResult, municipalityResult] = await Promise.all([
      supabase.from("parties").select("*").order("acronym"),
      supabase.from("municipalities").select("*").order("name"),
    ]);

    if (!partyResult.error) setParties(partyResult.data || []);
    if (!municipalityResult.error) {
      setMunicipalities(municipalityResult.data || []);
    }
  }

  async function loadMandates() {
    const { data, error } = await supabase
      .from("mandates")
      .select(`
        *,
        politician:politicians(name),
        party:parties(name, acronym),
        municipality:municipalities(name)
      `)
      .order("start_date", { ascending: false });

    if (!error) {
      setMandates((data || []) as Mandate[]);
    } else {
      setMessage("Erro ao carregar mandatos: " + error.message);
    }
  }

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, active")
        .eq("id", user.id)
        .single();

      if (!profile || !profile.active || profile.role !== "primary") {
        setMessage("Acesso não autorizado.");
        setLoading(false);
        return;
      }

      setName(profile.full_name || "Administrador");

      await Promise.all([
        loadPoliticians(),
        loadReferenceData(),
        loadMandates(),
      ]);

      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function savePolitician(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("politicians").insert({
      name: nome,
      photo_url: foto || null,
      biography: biografia || null,
      birth_date: aniversario || null,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar político: " + error.message);
      return;
    }

    setMessage("Político cadastrado com sucesso.");
    setNome("");
    setFoto("");
    setBiografia("");
    setAniversario("");
    await loadPoliticians();
  }

  async function saveMandate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("mandates").insert({
      politician_id: politicianId,
      position,
      sphere,
      municipality_id: municipalityId ? Number(municipalityId) : null,
      party_id: partyId ? Number(partyId) : null,
      start_date: startDate,
      end_date: endDate || null,
      status,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar mandato: " + error.message);
      return;
    }

    setMessage("Mandato cadastrado com sucesso.");
    setPoliticianId("");
    setPosition("");
    setSphere("municipal");
    setMunicipalityId("");
    setPartyId("");
    setStartDate("");
    setEndDate("");
    setStatus("active");

    await loadMandates();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return <main style={{ padding: 30 }}>Verificando acesso...</main>;
  }

  return (
    <main style={mainStyle}>
      <h1>Meu Político Favorito</h1>
      <h2>Painel administrativo</h2>
      <p>Bem-vindo, {name}.</p>

      <button onClick={logout}>Sair</button>

      {message && (
        <p style={{ padding: 12, background: "#f1f5f9", borderRadius: 6 }}>
          {message}
        </p>
      )}

      <hr style={dividerStyle} />

      <h2>Cadastrar político</h2>

      <form onSubmit={savePolitician}>
        <label>Nome completo</label>
        <input
          required
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          style={inputStyle}
        />

        <label>URL da foto</label>
        <input
          value={foto}
          onChange={(e) => setFoto(e.target.value)}
          placeholder="https://..."
          style={inputStyle}
        />

        <label>Biografia</label>
        <textarea
          value={biografia}
          onChange={(e) => setBiografia(e.target.value)}
          rows={4}
          style={inputStyle}
        />

        <label>Data de nascimento</label>
        <input
          type="date"
          value={aniversario}
          onChange={(e) => setAniversario(e.target.value)}
          style={inputStyle}
        />

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving ? "Salvando..." : "Cadastrar político"}
        </button>
      </form>

      <hr style={dividerStyle} />

      <h2>Políticos cadastrados ({politicians.length})</h2>

      {politicians.length === 0 ? (
        <p>Nenhum político cadastrado ainda.</p>
      ) : (
        politicians.map((politician) => (
          <div key={politician.id} style={itemStyle}>
            <strong>{politician.name}</strong>
            {politician.biography && <p>{politician.biography}</p>}
          </div>
        ))
      )}

      <hr style={dividerStyle} />

      <h2>Cadastrar mandato</h2>

      {politicians.length === 0 ? (
        <p>Cadastre um político antes de criar um mandato.</p>
      ) : (
        <form onSubmit={saveMandate}>
          <label>Político</label>
          <select
            required
            value={politicianId}
            onChange={(e) => setPoliticianId(e.target.value)}
            style={inputStyle}
          >
            <option value="">Selecione um político</option>
            {politicians.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <label>Cargo</label>
          <input
            required
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="Ex.: Prefeito, Vereador, Deputado Estadual"
            style={inputStyle}
          />

          <label>Esfera</label>
          <select
            required
            value={sphere}
            onChange={(e) => setSphere(e.target.value)}
            style={inputStyle}
          >
            <option value="municipal">Municipal</option>
            <option value="state">Estadual</option>
            <option value="federal">Federal</option>
          </select>

          <label>Município</label>
          <select
            value={municipalityId}
            onChange={(e) => setMunicipalityId(e.target.value)}
            style={inputStyle}
          >
            <option value="">Não se aplica</option>
            {municipalities.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <label>Partido</label>
          <select
            value={partyId}
            onChange={(e) => setPartyId(e.target.value)}
            style={inputStyle}
          >
            <option value="">Não informado</option>
            {parties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.acronym} - {p.name}
              </option>
            ))}
          </select>

          <label>Data de início</label>
          <input
            required
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={inputStyle}
          />

          <label>Data de término</label>
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
            style={inputStyle}
          />

          <label>Situação</label>
          <select
            required
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={inputStyle}
          >
            <option value="active">Em exercício</option>
            <option value="finished">Encerrado</option>
            <option value="interrupted">Interrompido</option>
          </select>

          <button type="submit" disabled={saving} style={buttonStyle}>
            {saving ? "Salvando..." : "Cadastrar mandato"}
          </button>
        </form>
      )}

      <hr style={dividerStyle} />

      <h2>Mandatos cadastrados ({mandates.length})</h2>

      {mandates.length === 0 ? (
        <p>Nenhum mandato cadastrado ainda.</p>
      ) : (
        mandates.map((mandate) => (
          <div key={mandate.id} style={itemStyle}>
            <strong>{mandate.politician?.name || "Político não identificado"}</strong>
            <p>Cargo: {mandate.position}</p>
            <p>Esfera: {sphereLabel(mandate.sphere)}</p>
            <p>Município: {mandate.municipality?.name || "Não informado"}</p>
            <p>
              Partido: {mandate.party
                ? `${mandate.party.acronym} - ${mandate.party.name}`
                : "Não informado"}
            </p>
            <p>Início: {formatDate(mandate.start_date)}</p>
            <p>
              Término: {mandate.end_date
                ? formatDate(mandate.end_date)
                : "Em aberto"}
            </p>
            <p>Situação: {statusLabel(mandate.status)}</p>
          </div>
        ))
      )}
    </main>
  );
}

function sphereLabel(value: string) {
  const labels: Record<string, string> = {
    municipal: "Municipal",
    state: "Estadual",
    federal: "Federal",
  };
  return labels[value] || value;
}

function statusLabel(value: string) {
  const labels: Record<string, string> = {
    active: "Em exercício",
    finished: "Encerrado",
    interrupted: "Interrompido",
  };
  return labels[value] || value;
}

function formatDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("pt-BR");
}

const mainStyle = {
  maxWidth: 900,
  margin: "0 auto",
  padding: 24,
  fontFamily: "Arial, sans-serif",
};

const inputStyle = {
  display: "block",
  width: "100%",
  padding: 12,
  marginTop: 6,
  marginBottom: 16,
  border: "1px solid #ccc",
  borderRadius: 6,
  fontSize: 16,
  boxSizing: "border-box" as const,
};

const buttonStyle = {
  padding: "12px 20px",
  background: "#172554",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  fontSize: 16,
  cursor: "pointer",
};

const dividerStyle = {
  margin: "28px 0",
};

const itemStyle = {
  padding: 14,
  border: "1px solid #ddd",
  borderRadius: 8,
  marginBottom: 10,
};
