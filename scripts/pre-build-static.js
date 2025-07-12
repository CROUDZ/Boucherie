#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const apiDir = path.join(process.cwd(), 'src', 'app', 'api');
const apiBackupDir = path.join(process.cwd(), 'api-backup-temp');
const pageFile = path.join(process.cwd(), 'src', 'app', 'page.tsx');
const pageBackupFile = path.join(process.cwd(), 'page-backup-temp.tsx');

console.log('🚀 Préparation du build statique...');

// Sauvegarder le dossier API en dehors de src/app
if (fs.existsSync(apiDir)) {
  if (fs.existsSync(apiBackupDir)) {
    fs.rmSync(apiBackupDir, { recursive: true, force: true });
  }
  fs.renameSync(apiDir, apiBackupDir);
  console.log('✅ Routes API sauvegardées temporairement');
} else {
  console.log('ℹ️  Aucun dossier API trouvé');
}

// Sauvegarder et remplacer page.tsx pour forcer StaticPageContent
if (fs.existsSync(pageFile)) {
  fs.copyFileSync(pageFile, pageBackupFile);
  
  // Créer une version statique de page.tsx
  const staticPageContent = `import type { Metadata } from "next";
import StaticPageContent from "@/components/layout/StaticPageContent";

export const metadata: Metadata = {
  title: "Boucherie Artisanale Paris - Viandes Halal depuis 1985",
  description:
    "Boucherie artisanale halal à Paris. Viandes fraîches d'exception : côte de bœuf, agneau de lait, volailles fermières. Livraison gratuite dès 50€.",
  openGraph: {
    title: "Boucherie Artisanale Paris - Viandes Halal d'Exception",
    description:
      "Découvrez notre sélection de viandes halal d'exception : côte de bœuf, agneau de lait, volailles fermières. Tradition familiale depuis 1985.",
  },
};

export default function Home() {
  // Mode statique forcé pour l'export
  return <StaticPageContent />;
}
`;
  
  fs.writeFileSync(pageFile, staticPageContent);
  console.log('✅ Page principale adaptée pour le mode statique');
}

console.log('✅ Préparation terminée');
