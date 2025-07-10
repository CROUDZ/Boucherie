import type { Metadata, Viewport } from "next";
import "../styles/globals.css";
import { siteConfig, businessInfo } from "@/lib/seo-config";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#722F37",
};

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: "%s | Boucherie Artisanale Paris",
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  publisher: siteConfig.author.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} - Viandes halal de qualité supérieure à Paris`,
      },
    ],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: "@boucherie_artisanale",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "business",
  verification: {
    google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteConfig.url}/#business`,
    name: businessInfo.name,
    legalName: businessInfo.legalName,
    description: siteConfig.description,
    url: siteConfig.url,
    telephone: businessInfo.telephone,
    email: businessInfo.email,
    foundingDate: businessInfo.foundingDate,
    hasMap: `https://maps.google.com/?q=${businessInfo.geo.latitude},${businessInfo.geo.longitude}`,
    logo: `${siteConfig.url}/logo.png`,
    image: siteConfig.ogImage,
    slogan: "Tradition et qualité halal depuis 1985",
    currenciesAccepted: "EUR",
    paymentAccepted: ["Cash", "Credit Card", "Debit Card"],
    priceRange: "€€",
    servesCuisine: "French",
    address: {
      "@type": "PostalAddress",
      streetAddress: businessInfo.address.streetAddress,
      addressLocality: businessInfo.address.addressLocality,
      postalCode: businessInfo.address.postalCode,
      addressRegion: businessInfo.address.addressRegion,
      addressCountry: businessInfo.address.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: businessInfo.geo.latitude,
      longitude: businessInfo.geo.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "12:30",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "15:00",
        closes: "19:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "08:00",
        closes: "19:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "08:00",
        closes: "12:30",
      },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Produits de Boucherie Halal",
      itemListElement: [
        {
          "@type": "Offer",
          price: "28.00",
          priceCurrency: "EUR",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "28.00",
            priceCurrency: "EUR",
            unitCode: "KGM",
          },
          itemOffered: {
            "@type": "Product",
            name: "Côte de Bœuf Halal",
            category: "Meat",
            description: "Pièce noble issue de nos meilleurs élevages halal",
          },
        },
        {
          "@type": "Offer",
          price: "32.00",
          priceCurrency: "EUR",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "32.00",
            priceCurrency: "EUR",
            unitCode: "KGM",
          },
          itemOffered: {
            "@type": "Product",
            name: "Agneau de Lait Halal",
            category: "Meat",
            description: "Tendreté exceptionnelle, élevé au lait maternel",
          },
        },
        {
          "@type": "Offer",
          price: "15.00",
          priceCurrency: "EUR",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "15.00",
            priceCurrency: "EUR",
            unitCode: "KGM",
          },
          itemOffered: {
            "@type": "Product",
            name: "Volailles Fermières Halal",
            category: "Poultry",
            description: "Poulets, canards et pintades élevés en plein air",
          },
        },
      ],
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "127",
      bestRating: "5",
      worstRating: "1",
    },
    review: [
      {
        "@type": "Review",
        reviewRating: {
          "@type": "Rating",
          ratingValue: "5",
          bestRating: "5",
        },
        author: {
          "@type": "Person",
          name: "Marie D.",
        },
        reviewBody:
          "Excellente qualité de viande halal, service irréprochable depuis des années!",
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Proposez-vous de la viande halal certifiée ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Oui, toutes nos viandes sont halal et certifiées. Nous respectons scrupuleusement les règles de l'abattage halal et travaillons uniquement avec des fournisseurs certifiés.",
        },
      },
      {
        "@type": "Question",
        name: "Livrez-vous à domicile ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Nous proposons la livraison gratuite à domicile pour toute commande supérieure à 50€ dans un rayon de 10km autour de notre boutique.",
        },
      },
      {
        "@type": "Question",
        name: "D'où proviennent vos viandes ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Nos viandes proviennent d'élevages locaux français respectueux du bien-être animal. Nous privilégions les circuits courts et la traçabilité.",
        },
      },
      {
        "@type": "Question",
        name: "Quels sont vos horaires d'ouverture ?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Nous sommes ouverts du mardi au vendredi de 8h-12h30 et 15h-19h, le samedi de 8h à 19h non-stop, et le dimanche de 8h à 12h30.",
        },
      },
    ],
  };

  return (
    <html lang="fr">
      <head>
        <link rel="canonical" href={siteConfig.url} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="msapplication-TileColor" content="#722F37" />
        <meta name="msapplication-config" content="/browserconfig.xml" />

        {/* Preconnect pour optimiser les ressources externes */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        {/* DNS-prefetch pour les ressources critiques */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />

        {/* Preload des ressources critiques - seulement si disponibles */}
        <link
          rel="preload"
          href="/fonts/inter-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          media="(prefers-reduced-motion: no-preference)"
        />

        {/* Prefetch des pages importantes */}
        <link rel="prefetch" href="/api/content/home.json" />
        <link rel="prefetch" href="/api/content/products.json" />
        <link rel="prefetch" href="/content/home.json" />
        <link rel="prefetch" href="/content/products.json" />

        {/* Structured Data - JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        
        {/* Netlify Identity Widget */}
        <script src="https://identity.netlify.com/v1/netlify-identity-widget.js" async></script>
      </head>
      <body>
        {children}
        
        {/* Script pour gérer les redirections Netlify Identity */}
        <script dangerouslySetInnerHTML={{
          __html: `
            if (window.netlifyIdentity) {
              window.netlifyIdentity.on("init", user => {
                if (!user) {
                  window.netlifyIdentity.on("login", () => {
                    if (window.location.pathname === "/admin" || window.location.pathname.startsWith("/admin/")) {
                      document.location.reload();
                    }
                  });
                }
              });
            }
          `
        }} />
      </body>
    </html>
  );
}
