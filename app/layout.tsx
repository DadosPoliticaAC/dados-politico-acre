
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "O Seringal | Dados minuciosos do seu político favorito (ou não).",
  description: "Dados minuciosos do seu político favorito (ou não). Plataforma independente de acompanhamento e fiscalização política no Acre.",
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
