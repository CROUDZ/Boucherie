import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../../styles/globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Administration - Boucherie Artisanale",
  description: "Interface d'administration pour la gestion du contenu",
  robots: "noindex, nofollow", // Empêche l'indexation de l'admin
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="bg-gray-50">
        {children}
      </body>
    </html>
  );
}
