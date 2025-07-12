"use client";

import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

interface HomeContent {
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  heroButtonText?: string;
  heroImage?: string;
  featuredImage?: string;
}

interface ProductsContent {
  items?: Array<{
    name: string;
    description: string;
    price: string;
    category?: string;
    origin?: string;
  }>;
}

interface ContactContent {
  address?: string;
  phone?: string;
  email?: string;
  hours?: string;
}

interface AboutContent {
  story?: string;
  mission?: string;
  values?: string;
}

export default function StaticPageContent() {
  const [homeContent, setHomeContent] = useState<HomeContent>({});
  const [productsContent, setProductsContent] = useState<ProductsContent>({});
  const [contactContent, setContactContent] = useState<ContactContent>({});
  const [aboutContent, setAboutContent] = useState<AboutContent>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContent = async () => {
      try {
        // Charger le contenu depuis les fichiers JSON statiques
        const [homeRes, productsRes, contactRes, aboutRes] = await Promise.all([
          fetch('/api/content/home.json').catch(() => fetch('/content/home.json')),
          fetch('/api/content/products.json').catch(() => fetch('/content/products.json')),
          fetch('/api/content/contact.json').catch(() => fetch('/content/contact.json')),
          fetch('/api/content/about.json').catch(() => fetch('/content/about.json'))
        ]);

        const [home, products, contact, about] = await Promise.all([
          homeRes.ok ? homeRes.json() : {},
          productsRes.ok ? productsRes.json() : {},
          contactRes.ok ? contactRes.json() : {},
          aboutRes.ok ? aboutRes.json() : {}
        ]);

        setHomeContent(home);
        setProductsContent(products);
        setContactContent(contact);
        setAboutContent(about);
      } catch (error) {
        console.error('Erreur lors du chargement du contenu:', error);
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  const heroTitle = homeContent.heroTitle || "Boucherie Artisanale de Qualité";
  const heroSubtitle = homeContent.heroSubtitle || "Des viandes d'exception depuis 1990";
  const heroDescription = homeContent.heroDescription || "Découvrez notre sélection de viandes fraîches, issues d'élevages locaux et respectueux du bien-être animal.";
  const heroButtonText = homeContent.heroButtonText || "Découvrir nos produits";
  const heroImage = homeContent.heroImage || "/uploads/1752334716937-resized_header.jpg";

  return (
    <main className="min-h-screen bg-white overflow-x-hidden">
      <Header />
      
      {/* Hero Section */}
      <section 
        className="relative h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(139, 0, 0, 0.7), rgba(139, 0, 0, 0.7)), url('${heroImage}')`
        }}
      >
        <div className="container mx-auto px-4 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-shadow-lg">
            {heroTitle}
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-shadow">
            {heroSubtitle}
          </p>
          <p className="text-lg md:text-xl mb-8 max-w-3xl mx-auto text-shadow">
            {heroDescription}
          </p>
          <a 
            href="#produits" 
            className="inline-block bg-red-800 hover:bg-red-900 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
          >
            {heroButtonText}
          </a>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="produits" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-red-800 mb-4">
              Nos Spécialités
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Une sélection rigoureuse pour votre satisfaction
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(productsContent.items || []).slice(0, 6).map((product, index) => (
              <div key={index} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                <h3 className="text-xl font-bold text-red-800 mb-3">
                  {product.name}
                </h3>
                <p className="text-gray-600 mb-4">
                  {product.description}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-red-800">
                    {product.price}
                  </span>
                  {product.category && (
                    <span className="text-sm text-gray-500 italic">
                      {product.category}
                    </span>
                  )}
                </div>
                {product.origin && (
                  <p className="text-sm text-gray-500 mt-2">
                    <strong>Origine:</strong> {product.origin}
                  </p>
                )}
              </div>
            ))}
          </div>
          
          {(productsContent.items || []).length > 6 && (
            <div className="text-center mt-12">
              <button className="bg-red-800 hover:bg-red-900 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-300">
                Voir tous nos produits
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Commitments Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-red-800 mb-4">
              Nos Engagements
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🥩</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Qualité Premium</h3>
              <p className="text-gray-600">
                Sélection rigoureuse de nos viandes auprès d'éleveurs locaux
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-red-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🌱</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Éthique & Local</h3>
              <p className="text-gray-600">
                Partenariats avec des éleveurs respectueux du bien-être animal
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-red-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">👨‍🍳</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Savoir-faire</h3>
              <p className="text-gray-600">
                Tradition familiale et expertise artisanale depuis des générations
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-red-800 mb-4">
              Nous Contacter
            </h2>
          </div>
          
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center">
                  <span className="text-red-800 text-xl mr-3">📍</span>
                  <div>
                    <strong className="text-red-800">Adresse</strong>
                    <p className="text-gray-600">{contactContent.address || "Adresse à définir"}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <span className="text-red-800 text-xl mr-3">📞</span>
                  <div>
                    <strong className="text-red-800">Téléphone</strong>
                    <p className="text-gray-600">{contactContent.phone || "Téléphone à définir"}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <span className="text-red-800 text-xl mr-3">📧</span>
                  <div>
                    <strong className="text-red-800">Email</strong>
                    <p className="text-gray-600">{contactContent.email || "Email à définir"}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <span className="text-red-800 text-xl mr-3">🕒</span>
                  <div>
                    <strong className="text-red-800">Horaires</strong>
                    <p className="text-gray-600">{contactContent.hours || "Horaires à définir"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      <style jsx>{`
        .text-shadow {
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        }
        .text-shadow-lg {
          text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.7);
        }
      `}</style>
    </main>
  );
}
