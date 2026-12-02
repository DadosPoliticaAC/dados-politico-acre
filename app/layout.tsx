
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meu político favorito | Transparência e fiscalização",
  description: "Plataforma independente para acompanhar, comparar e fiscalizar mandatos políticos no Acre.",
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
