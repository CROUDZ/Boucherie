import type { Metadata } from "next";
import AdminWrapper from "@/components/admin/AdminWrapper";
import PageContent from "@/components/layout/PageContent";
import StaticPageContent from "@/components/layout/StaticPageContent";
import { FEATURES } from "@/lib/app-config";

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
  // Détecter le mode statique de plusieurs façons
  const isStaticMode = process.env.NEXT_PUBLIC_STATIC_MODE === "true" || 
                       process.env.FORCE_STATIC_EXPORT === "true" ||
                       typeof window !== 'undefined' && !window.location.hostname.includes('localhost');
  
  if (isStaticMode) {
    return <StaticPageContent />;
  }
  
  // PRIORITÉ ABSOLUE : En mode dynamique, utiliser AdminWrapper si admin activé
  if (FEATURES.ADMIN_ENABLED && FEATURES.EDITING_ENABLED) {
    return (
      <AdminWrapper>
        <PageContent />
      </AdminWrapper>
    );
  } else {
    return <PageContent />;
  }
}
