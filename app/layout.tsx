
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Observatório Político do Acre | Dados e fiscalização",
  description: "Base pública independente para consulta de mandatos, representantes e fiscalização política no Acre.",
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
