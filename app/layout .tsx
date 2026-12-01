
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meu Político Favorito | Transparência e fiscalização",
  description: "Portal independente de acompanhamento político do Acre.",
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
