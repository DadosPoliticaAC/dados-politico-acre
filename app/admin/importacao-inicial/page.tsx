"use client";

import Link from "next/link";

export default function ImportacaoInicialPage() {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px", color: "#172033" }}>
      <Link href="/admin">Voltar ao painel administrativo</Link>
      <h1 style={{ marginTop: 28 }}>Importação inicial desativada</h1>
      <p>Esta rotina foi desativada porque utilizava uma relação estática de representantes e períodos que precisa de conferência individual antes de qualquer nova gravação.</p>
      <p>Nenhum dado foi importado ou alterado por esta página.</p>
      <p>Os cadastros devem ser feitos pelo módulo administrativo de políticos e mandatos, com fonte documental, data de conferência e revisão antes da publicação.</p>
      <Link href="/admin/cadastros" style={{ display: "inline-block", marginTop: 12, padding: "12px 18px", background: "#087A3E", color: "#fff", textDecoration: "none", fontWeight: 700 }}>
        Abrir cadastro de políticos e mandatos
      </Link>
    </main>
  );
}
