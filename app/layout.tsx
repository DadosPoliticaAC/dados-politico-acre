import type { Metadata } from "next";
import "./globals.css";
import "./intelligence-theme.css";

const siteUrl = "https://dados-politico-acre.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    absolute: "O Seringal",
  },
  applicationName: "O Seringal",
  description:
    "O Seringal é uma plataforma independente de acompanhamento e fiscalização política no Acre. Consulte remuneração, atuação legislativa, equipes, gastos de gabinete e fontes documentais.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/seringal-logo.webp", type: "image/webp" }],
    shortcut: "/seringal-logo.webp",
    apple: "/seringal-logo.webp",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "O Seringal",
    title: "O Seringal",
    description:
      "Dados minuciosos do seu político favorito (ou não). Fiscalização política independente no Acre.",
    images: [{ url: "/seringal-logo.webp", alt: "O Seringal" }],
  },
  twitter: {
    card: "summary",
    title: "O Seringal",
    description:
      "Fiscalização política independente no Acre. Dados, fontes e mandatos.",
    images: ["/seringal-logo.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "O Seringal",
  alternateName: "O Seringal - Política sem verniz",
  url: siteUrl,
  inLanguage: "pt-BR",
  description:
    "Plataforma independente de acompanhamento e fiscalização política no Acre.",
  publisher: {
    "@type": "Organization",
    name: "O Seringal",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/seringal-logo.webp`,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteStructuredData).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
