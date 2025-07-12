import type { Metadata } from "next";
import AdminWrapper from "@/components/admin/AdminWrapper";
import PageContent from "@/components/layout/PageContent";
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
  // PRIORITÉ ABSOLUE : En mode statique, ne JAMAIS charger AdminWrapper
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
