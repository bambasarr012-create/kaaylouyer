import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KaayLouyer — Annonces vérifiées au Sénégal",
  description:
    "Louez un appartement, une maison, une boutique ou un bureau au Sénégal, en toute confiance. Chaque annonce est vérifiée avant publication.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Work+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-sable text-encre font-body">{children}</body>
    </html>
  );
}
