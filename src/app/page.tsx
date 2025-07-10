import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";

// Lazy loading des composants non-critiques avec Suspense
const ProductsSection = dynamic(() => import("@/components/ProductsSection"), {
  loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
  ssr: true,
});

const CommitmentsSection = dynamic(
  () => import("@/components/CommitmentsSection"),
  {
    loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
    ssr: true,
  },
);

const GallerySection = dynamic(() => import("@/components/GallerySection"), {
  loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
  ssr: true, // Chargé côté serveur avec lazy loading
});

const ContactSection = dynamic(() => import("@/components/ContactSection"), {
  loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
  ssr: true,
});

const Footer = dynamic(() => import("@/components/Footer"), {
  loading: () => <div className="h-32 bg-gray-50 animate-pulse" />,
  ssr: true,
});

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
  return (
    <main className="min-h-screen bg-white overflow-x-hidden">
      <Header />
      <HeroSection />
      <ProductsSection />
      <CommitmentsSection />
      <GallerySection />
      <ContactSection />
      <Footer />
    </main>
  );
}
