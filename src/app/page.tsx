
import type { Metadata } from 'next';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import ProductsSection from '@/components/ProductsSection';
import CommitmentsSection from '@/components/CommitmentsSection';
import GallerySection from '@/components/GallerySection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Boucherie Artisanale Paris - Viandes Halal d\'Exception depuis 1985',
  description: 'Boucherie artisanale halal à Paris. Découvrez nos viandes fraîches d\'exception : côte de bœuf, agneau de lait, volailles fermières. Livraison gratuite dès 50€.',
  openGraph: {
    title: 'Boucherie Artisanale Paris - Viandes Halal d\'Exception',
    description: 'Découvrez notre sélection de viandes halal d\'exception : côte de bœuf, agneau de lait, volailles fermières. Tradition familiale depuis 1985.',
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
