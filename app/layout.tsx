
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Banco de Dados Políticos AC | Transparência e fiscalização",
  description: "Portal independente para consultar, comparar e fiscalizar mandatos políticos no Acre.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
