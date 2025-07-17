"use client";

import dynamic from "next/dynamic";

const Header = dynamic(() => import("@/components/layout/Header"), {
  loading: () => <div className="h-16 bg-gray-50 animate-pulse rounded-lg" />,
  ssr: true,
});

const HeroSection = dynamic(() => import("@/components/sections/HeroSection"), {
  loading: () => <div className="h-64 bg-gray-50 animate-pulse rounded-lg" />,
  ssr: true,
});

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
    </main>
  );
}
