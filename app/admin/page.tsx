
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Source = {
  id: string;
  name: string;
  agency: string;
  sphere: string;
  data_type: string;
  source_url: string;
  access_type: string;
  active: boolean;
  last_sync_at: string | null;
  sync_status: string;
  last_error: string | null;
};

const initialForm = {
  name: "",
  agency: "",
  sphere: "state",
  data_type: "other",
  source_url: "",
  access_type: "manual",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: 11,
  border: "1px solid #cbd5e1",
  borderRadius: 6,
  marginTop: 5,
  marginBottom: 14,
  boxSizing: "border-box",
};

const buttonStyle: React.CSSProperties = {
  padding: "11px 16px",
  background: "#1d4ed8",
  color: "#fff",
  border: 0,
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: 600,
};

export default function SourcesPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [consulting, setConsulting] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    checkAdmin();
  }, []);

  async function checkAdmin() {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      window.location.href = "/login";
      return;
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role, active")
      .eq("id", data.user.id)
      .single();

    if (
      error ||
      !profile ||
      profile.role !== "primary" ||
      profile.active !== true
    ) {
      setMessage("Acesso restrito ao administrador principal.");
      setLoading(false);
      return;
    }

    await loadSources();
  }

  async function loadSources() {
    setLoading(true);

    const { data, error } = await supabase
      .from("data_sources")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Erro ao carregar fontes: " + error.message);
    } else {
      setSources(data || []);
    }

    setLoading(false);
  }

  async function addSource(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("data_sources")
      .insert({
        ...form,
        active: true,
        sync_status: "pending",
      });

    if (error) {
      setMessage("Erro ao cadastrar fonte: " + error.message);
    } else {
      setMessage("Fonte cadastrada com sucesso.");
      setForm(initialForm);
      await loadSources();
    }

    setSaving(false);
  }

  async function toggleSource(source: Source) {
    const { error } = await supabase
      .from("data_sources")
      .update({ active: !source.active })
      .eq("id", source.id);

    if (error) {
      setMessage("Erro ao atualizar fonte: " + error.message);
    } else {
      await loadSources();
    }
  }

  async function consultOpenData() {
    setConsulting(true);
    setMessage("");

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        setMessage("Faça login novamente.");
        return;
      }

      const response = await fetch("/api/fontes/dados-abertos", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Erro na consulta.");
        return;
      }

      setMessage(
        `Consulta concluída. Conjuntos encontrados: ${result.total}.`
      );

      await loadSources();
    } catch {
      setMessage("Erro ao conectar com o serviço de dados abertos.");
    } finally {
      setConsulting(false);
    }
  }

  if (loading) {
    return <main style={{ padding: 32 }}>Carregando painel...</main>;
  }

  return (
    <main
      style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: 24,
        color: "#172033",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>Fontes e Integrações</h1>

      <p>
        Gerenciamento das fontes oficiais utilizadas pelo Banco de Dados
        Políticos AC.
      </p>

      <button
        onClick={consultOpenData}
        disabled={consulting}
        style={{
          ...buttonStyle,
          opacity: consulting ? 0.6 : 1,
        }}
      >
        {consulting
          ? "Consultando..."
          : "Consultar Dados Abertos do Acre"}
      </button>

      {message && (
        <p
          style={{
            padding: 12,
            background: "#eff6ff",
            borderRadius: 6,
            marginTop: 16,
          }}
        >
          {message}
        </p>
      )}

      <hr style={{ margin: "28px 0" }} />

      <h2>Cadastrar nova fonte</h2>

      <form onSubmit={addSource}>
        <label>Nome da fonte</label>
        <input
          style={inputStyle}
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          required
        />

        <label>Órgão responsável</label>
        <input
          style={inputStyle}
          value={form.agency}
          onChange={(e) =>
            setForm({ ...form, agency: e.target.value })
          }
          required
        />

        <label>Esfera</label>
        <select
          style={inputStyle}
          value={form.sphere}
          onChange={(e) =>
            setForm({ ...form, sphere: e.target.value })
          }
        >
          <option value="state">Estadual</option>
          <option value="municipal">Municipal</option>
          <option value="federal">Federal</option>
        </select>

        <label>Tipo de informação</label>
        <select
          style={inputStyle}
          value={form.data_type}
          onChange={(e) =>
            setForm({ ...form, data_type: e.target.value })
          }
        >
          <option value="personnel">Servidores e pessoal</option>
          <option value="expenses">Despesas públicas</option>
          <option value="legislative">Despesas legislativas</option>
          <option value="contracts">Contratos</option>
          <option value="projects">Obras e projetos</option>
          <option value="other">Outros dados</option>
        </select>

        <label>Endereço da fonte ou API</label>
        <input
          style={inputStyle}
          type="url"
          value={form.source_url}
          onChange={(e) =>
            setForm({ ...form, source_url: e.target.value })
          }
          required
        />

        <label>Forma de acesso</label>
        <select
          style={inputStyle}
          value={form.access_type}
          onChange={(e) =>
            setForm({ ...form, access_type: e.target.value })
          }
        >
          <option value="api">API</option>
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
          <option value="manual">Manual</option>
        </select>

        <button
          type="submit"
          disabled={saving}
          style={buttonStyle}
        >
          {saving ? "Salvando..." : "Cadastrar fonte"}
        </button>
      </form>

      <hr style={{ margin: "32px 0" }} />

      <h2>Fontes cadastradas ({sources.length})</h2>

      {sources.length === 0 && (
        <p>Nenhuma fonte cadastrada.</p>
      )}

      {sources.map((source) => (
        <section
          key={source.id}
          style={{
            border: "1px solid #dbe2ea",
            borderRadius: 8,
            padding: 18,
            marginBottom: 14,
          }}
        >
          <h3>{source.name}</h3>

          <p>
            <strong>Órgão:</strong> {source.agency}
          </p>

          <p>
            <strong>Esfera:</strong> {source.sphere}
          </p>

          <p>
            <strong>Tipo:</strong> {source.data_type}
          </p>

          <p>
            <strong>Endereço:</strong>{" "}
            <a
              href={source.source_url}
              target="_blank"
              rel="noreferrer"
            >
              Acessar fonte
            </a>
          </p>

          <p>
            <strong>Status:</strong> {source.sync_status}
          </p>

          <p>
            <strong>Última consulta:</strong>{" "}
            {source.last_sync_at
              ? new Date(source.last_sync_at).toLocaleString("pt-BR")
              : "Ainda não consultada"}
          </p>

          {source.last_error && (
            <p style={{ color: "#b91c1c" }}>
              <strong>Erro:</strong> {source.last_error}
            </p>
          )}

          <button
            onClick={() => toggleSource(source)}
            style={{
              ...buttonStyle,
              background: source.active ? "#b91c1c" : "#15803d",
            }}
          >
            {source.active ? "Desativar fonte" : "Ativar fonte"}
          </button>
        </section>
      ))}
    </main>
  );
}
