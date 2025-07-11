"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AdminBanner from "@/components/AdminBanner";

// Check if admin mode is enabled
const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === 'true';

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

export default function AdminHome() {
  const router = useRouter();

  useEffect(() => {
    // Redirect if not in admin mode
    if (!isAdminMode) {
      router.push('/');
    }
  }, [router]);

  // Don't render anything if not in admin mode
  if (!isAdminMode) {
    return null;
  }
  const handlePreview = () => {
    window.open('/', '_blank');
  };

  const handlePublish = () => {
    // Ici on pourrait ajouter une logique de publication
    alert('Modifications publiées avec succès!');
  };

  return (
    <main className="min-h-screen bg-white overflow-x-hidden">
      <AdminBanner onPreview={handlePreview} onPublish={handlePublish} />
      <div className="pt-32"> {/* Décalage pour le bandeau fixe + header */}
        <Header />
        <HeroSection />
        <ProductsSection />
        <CommitmentsSection />
        <GallerySection />
        <ContactSection />
        <Footer />
      </div>
    </main>
  );
}
