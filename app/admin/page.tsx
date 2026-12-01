
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Politician = {
  id: string;
  nome: string;
  foto_url: string | null;
  biografia: string | null;
  data_de_aniversario: string | null;
};

export default function AdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [politicians, setPoliticians] = useState<Politician[]>([]);
  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState("");
  const [biografia, setBiografia] = useState("");
  const [aniversario, setAniversario] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadPoliticians() {
    const { data } = await supabase
      .from("politicians")
      .select("*")
      .order("nome");

    setPoliticians(data || []);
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
      await loadPoliticians();
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function savePolitician(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("politicians").insert({
      nome,
      foto_url: foto || null,
      biografia: biografia || null,
      data_de_aniversario: aniversario || null,
    });

    setSaving(false);

    if (error) {
      setMessage("Erro ao cadastrar: " + error.message);
      return;
    }

    setMessage("Político cadastrado com sucesso.");
    setNome("");
    setFoto("");
    setBiografia("");
    setAniversario("");
    await loadPoliticians();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return <main style={{ padding: 30 }}>Verificando acesso...</main>;
  }

  return (
    <main style={{
      maxWidth: 900,
      margin: "0 auto",
      padding: 24,
      fontFamily: "Arial, sans-serif"
    }}>
      <h1>Meu Político Favorito</h1>
      <h2>Painel administrativo</h2>
      <p>Bem-vindo, {name}.</p>

      <button onClick={logout}>Sair</button>

      <hr style={{ margin: "28px 0" }} />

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

      {message && <p>{message}</p>}

      <hr style={{ margin: "28px 0" }} />

      <h2>Políticos cadastrados ({politicians.length})</h2>

      {politicians.length === 0 ? (
        <p>Nenhum político cadastrado ainda.</p>
      ) : (
        politicians.map((politician) => (
          <div key={politician.id} style={{
            padding: 14,
            border: "1px solid #ddd",
            borderRadius: 8,
            marginBottom: 10
          }}>
            <strong>{politician.nome}</strong>
            {politician.biografia && <p>{politician.biografia}</p>}
          </div>
        ))
      )}
    </main>
  );
}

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
