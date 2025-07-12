"use client";

import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";
import HeroSection from "@/components/sections/HeroSection";

// Lazy loading des composants non-critiques avec Suspense
const ProductsSection = dynamic(
  () => import("@/components/sections/ProductsSection"),
  {
    loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
    ssr: true,
  },
);

const CommitmentsSection = dynamic(
  () => import("@/components/sections/CommitmentsSection"),
  {
    loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
    ssr: true,
  },
);

const GallerySection = dynamic(
  () => import("@/components/sections/GallerySection"),
  {
    loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
    ssr: true,
  },
);

const ContactSection = dynamic(
  () => import("@/components/sections/ContactSection"),
  {
    loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
    ssr: true,
  },
);

const Footer = dynamic(() => import("@/components/layout/Footer"), {
  loading: () => <div className="h-32 bg-gray-50 animate-pulse" />,
  ssr: true,
});

const TemporaryChangesIndicator = dynamic(
  () => import("@/components/admin/TemporaryChangesIndicator"),
  {
    ssr: false, // Ne pas renderer côté serveur pour éviter les erreurs d'hydratation
  },
);

const AuthDebugInfo = dynamic(
  () => import("@/components/admin/AuthDebugInfo"),
  {
    ssr: false, // Ne pas renderer côté serveur pour éviter les erreurs d'hydratation
  },
);

export default function PageContent() {
  return (
    <main className="min-h-screen bg-white overflow-x-hidden">
      <Header />
      <HeroSection />
      <ProductsSection />
      <CommitmentsSection />
      <GallerySection />
      <ContactSection />
      <Footer />
      
      {/* Indicateur des changements temporaires (Vercel uniquement) */}
      <TemporaryChangesIndicator />
      
      {/* Debug d'authentification */}
      <AuthDebugInfo />
    </main>
  );
}
