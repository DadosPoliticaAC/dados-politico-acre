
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

export default function SourcesPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    agency: "",
    sphere: "state",
    data_type: "expenses",
    source_url: "",
    access_type: "manual",
  });

  async function checkAdmin() {
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      window.location.href = "/login";
      return false;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, active")
      .eq("id", auth.user.id)
      .single();

    if (!profile || profile.role !== "primary" || !profile.active) {
      window.location.href = "/";
      return false;
    }

    return true;
  }

  async function loadSources() {
    setLoading(true);

    const allowed = await checkAdmin();

    if (!allowed) {
      setLoading(false);
      return;
    }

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

  useEffect(() => {
    loadSources();
  }, []);

  async function addSource(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase
      .from("data_sources")
      .insert({
        ...form,
        active: true,
        sync_status: "pending",
      });

    if (error) {
      setMessage("Erro ao cadastrar: " + error.message);
      return;
    }

    setMessage("Fonte cadastrada com sucesso.");

    setForm({
      name: "",
      agency: "",
      sphere: "state",
      data_type: "expenses",
      source_url: "",
      access_type: "manual",
    });

    loadSources();
  }

  async function toggleSource(source: Source) {
    const { error } = await supabase
      .from("data_sources")
      .update({ active: !source.active })
      .eq("id", source.id);

    if (error) {
      setMessage(error.message);
    } else {
      loadSources();
    }
  }

  const types: Record<string, string> = {
    expenses: "Despesas públicas",
    personnel: "Servidores e comissionados",
    movements: "Nomeações e exonerações",
    legislative: "Despesas parlamentares",
    staff: "Quantidade de funcionários",
    budget: "Orçamento e arrecadação",
    projects: "Obras e investimentos",
    contracts: "Contratos e licitações",
    other: "Outros dados",
  };

  const spheres: Record<string, string> = {
    municipal: "Municipal",
    state: "Estadual",
    federal: "Federal",
  };

  if (loading) {
    return <main style={{ padding: 32 }}>Carregando painel...</main>;
  }

  return (
    <main style={{
      
<button
  onClick={async () => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) {
      alert("Faça login novamente.");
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
      alert(result.error || "Erro na consulta.");
      return;
    }

    alert(`Consulta concluída! Conjuntos encontrados: ${result.total}`);
  }}
>
  Consultar Dados Abertos do Acre
</button>

      maxWidth: 1100,
      margin: "0 auto",
      padding: 24,
      color: "#172033",
      fontFamily: "Arial, sans-serif"
    }}>
      <a href="/admin" style={{ color: "#2563eb" }}>
        ← Voltar ao painel administrativo
      </a>

      <h1 style={{ marginTop: 24 }}>
        Fontes e integrações
      </h1>

      <p style={{ color: "#64748b" }}>
        Cadastro e acompanhamento das fontes oficiais do Banco de Dados Políticos AC.
      </p>

      {message && (
        <p style={{
          padding: 12,
          background: "#eff6ff",
          borderRadius: 8
        }}>
          {message}
        </p>
      )}

      <section style={{
        marginTop: 28,
        padding: 22,
        border: "1px solid #e2e8f0",
        borderRadius: 12
      }}>
        <h2>Adicionar fonte oficial</h2>

        <form onSubmit={addSource}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14
          }}>
            <label>
              Nome da fonte
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Portal da Transparência"
                style={inputStyle}
              />
            </label>

            <label>
              Órgão responsável
              <input
                required
                value={form.agency}
                onChange={e => setForm({ ...form, agency: e.target.value })}
                placeholder="Governo do Acre"
                style={inputStyle}
              />
            </label>

            <label>
              Esfera
              <select
                value={form.sphere}
                onChange={e => setForm({ ...form, sphere: e.target.value })}
                style={inputStyle}
              >
                <option value="municipal">Municipal</option>
                <option value="state">Estadual</option>
                <option value="federal">Federal</option>
              </select>
            </label>

            <label>
              Tipo de informação
              <select
                value={form.data_type}
                onChange={e => setForm({ ...form, data_type: e.target.value })}
                style={inputStyle}
              >
                {Object.entries(types).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label>
              Forma de acesso
              <select
                value={form.access_type}
                onChange={e => setForm({ ...form, access_type: e.target.value })}
                style={inputStyle}
              >
                <option value="manual">Manual</option>
                <option value="api">API</option>
                <option value="csv">Arquivo CSV</option>
                <option value="json">Arquivo JSON</option>
              </select>
            </label>

            <label>
              Endereço oficial da fonte
              <input
                required
                type="url"
                value={form.source_url}
                onChange={e => setForm({ ...form, source_url: e.target.value })}
                placeholder="https://..."
                style={inputStyle}
              />
            </label>
          </div>

          <button type="submit" style={buttonStyle}>
            Cadastrar fonte
          </button>
        </form>
      </section>

      <section style={{ marginTop: 36 }}>
        <h2>Fontes cadastradas ({sources.length})</h2>

        {sources.length === 0 && (
          <p>Nenhuma fonte cadastrada.</p>
        )}

        <div style={{ display: "grid", gap: 14 }}>
          {sources.map(source => (
            <article
              key={source.id}
              style={{
                padding: 18,
                border: "1px solid #e2e8f0",
                borderRadius: 12
              }}
            >
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 12
              }}>
                <div>
                  <h3 style={{ margin: 0 }}>{source.name}</h3>
                  <p>{source.agency} · {spheres[source.sphere]}</p>
                  <p>{types[source.data_type] || source.data_type}</p>
                  <p>
                    Acesso: {source.access_type.toUpperCase()}
                  </p>
                  <a
                    href={source.source_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Abrir fonte oficial
                  </a>
                  <p>
                    Última atualização:{" "}
                    {source.last_sync_at
                      ? new Date(source.last_sync_at).toLocaleString("pt-BR")
                      : "Ainda não sincronizada"}
                  </p>
                  <p>
                    Situação: {source.sync_status}
                  </p>
                  {source.last_error && (
                    <p style={{ color: "#b91c1c" }}>
                      Erro: {source.last_error}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => toggleSource(source)}
                  style={{
                    ...buttonStyle,
                    background: source.active ? "#991b1b" : "#166534",
                    height: 42
                  }}
                >
                  {source.active ? "Desativar" : "Ativar"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: 11,
  marginTop: 6,
  border: "1px solid #cbd5e1",
  borderRadius: 7,
  boxSizing: "border-box",
};

const buttonStyle: React.CSSProperties = {
  marginTop: 18,
  padding: "12px 20px",
  border: 0,
  borderRadius: 7,
  background: "#1d4ed8",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 600,
};
