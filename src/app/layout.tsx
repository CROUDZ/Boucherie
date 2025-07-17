import React, { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "../styles/globals.css"; // à garder pour éviter les erreurs dev

import { PreviewProvider } from "@/context/PreviewContext";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#722F37",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="msapplication-TileColor" content="#722F37" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <title>Boucherie</title>
        <meta
          name="description"
          content="Découvrez votre boucherie de confiance : viandes fraîches, charcuteries artisanales, conseils personnalisés et produits locaux pour tous vos repas. Qualité, tradition et saveurs au rendez-vous."
        />

        {/* Google Fonts Optimisés */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />

        {/* Préchargement CSS Tailwind */}
        <link
          rel="preload"
          as="style"
          href="/_next/static/css/dcf3c7beba7d48aa.css"
        />
        <noscript>
          <link
            rel="stylesheet"
            href="/_next/static/css/dcf3c7beba7d48aa.css"
          />
        </noscript>

        {/* Préchargement contenu */}
        <link rel="prefetch" href="/content/about.json" />
        <link rel="prefetch" href="/content/contact.json" />
        <link rel="prefetch" href="/content/footer.json" />
        <link rel="prefetch" href="/content/gallery.json" />
        <link rel="prefetch" href="/content/header.json" />
        <link rel="prefetch" href="/content/home.json" />
        <link rel="prefetch" href="/content/products.json" />
      </head>
      <body>
        <PreviewProvider>{children}</PreviewProvider>
      </body>
    </html>
  );
}
