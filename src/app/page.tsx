import type { Metadata } from "next";
import AdminWrapper from "@/components/AdminWrapper";
import PageContent from "@/components/PageContent";

// Check if admin mode is enabled
const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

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
  if (isAdminMode) {
    return (
      <AdminWrapper>
        <PageContent />
      </AdminWrapper>
    );
  }

  return <PageContent />;
}
