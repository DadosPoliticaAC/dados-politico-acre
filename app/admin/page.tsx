
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("full_name, role, active")
        .eq("id", user.id)
        .single();

      if (error || !profile || !profile.active || profile.role !== "primary") {
        setError("Acesso não autorizado.");
        setLoading(false);
        return;
      }

      setName(profile.full_name || "Administrador");
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return <main style={{ padding: 30 }}>Verificando acesso...</main>;
  }

  if (error) {
    return <main style={{ padding: 30 }}>{error}</main>;
  }

  return (
    <main style={{ padding: 30, fontFamily: "Arial, sans-serif" }}>
      <h1>Meu Político Favorito</h1>
      <h2>Painel administrativo</h2>
      <p>Bem-vindo, {name}.</p>
      <p>Seu acesso de administrador principal foi reconhecido.</p>

      <button onClick={logout} style={{
        padding: "12px 20px",
        background: "#172554",
        color: "#fff",
        border: "none",
        borderRadius: 8
      }}>
        Sair
      </button>
    </main>
  );
}
