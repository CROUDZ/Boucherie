import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Boucherie Artisanale - Tradition et Qualité Halal à Paris',
    template: '%s | Boucherie Artisanale Paris'
  },
  description: 'Boucherie artisanale halal à Paris depuis 1985. Viandes fraîches d\'exception, volailles fermières, charcuteries maison. Élevage local, traçabilité garantie. Livraison gratuite dès 50€.',
  keywords: [
    'boucherie halal paris',
    'viande fraîche halal',
    'boucherie artisanale',
    'volaille fermière',
    'charcuterie maison',
    'côte de bœuf',
    'agneau de lait',
    'élevage local',
    'certification halal',
    'livraison viande paris',
    'boucher traditionnel',
    'qualité supérieure'
  ],
  authors: [{ name: 'Boucherie Artisanale', url: 'https://boucherie-artisanale.fr' }],
  creator: 'Boucherie Artisanale',
  publisher: 'Boucherie Artisanale',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://boucherie-artisanale.fr'),
  alternates: {
    canonical: 'https://boucherie-artisanale.fr',
  },
  openGraph: {
    title: 'Boucherie Artisanale - Viandes Halal d\'Exception à Paris',
    description: 'Depuis 1985, découvrez notre savoir-faire artisanal : viandes fraîches halal, volailles fermières, charcuteries maison. Qualité supérieure garantie.',
    url: 'https://boucherie-artisanale.fr',
    siteName: 'Boucherie Artisanale Paris',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Boucherie Artisanale - Viandes halal de qualité supérieure à Paris',
      },
    ],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Boucherie Artisanale - Viandes Halal d\'Exception',
    description: 'Depuis 1985, découvrez notre savoir-faire artisanal : viandes fraîches halal de qualité supérieure.',
    images: ['/og-image.jpg'],
    creator: '@boucherie_artisanale',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  category: 'business',
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': 'https://boucherie-artisanale.fr/#business',
    name: 'Boucherie Artisanale',
    description: 'Boucherie artisanale halal à Paris depuis 1985. Spécialiste des viandes fraîches d\'exception, volailles fermières et charcuteries maison.',
    url: 'https://boucherie-artisanale.fr',
    telephone: '+33123456789',
    email: 'contact@boucherie-artisanale.fr',
    foundingDate: '1985',
    hasMap: 'https://maps.google.com/?q=48.8566,2.3522',
    logo: 'https://boucherie-artisanale.fr/logo.png',
    image: 'https://boucherie-artisanale.fr/og-image.jpg',
    slogan: 'Tradition et qualité halal depuis 1985',
    currenciesAccepted: 'EUR',
    paymentAccepted: ['Cash', 'Credit Card', 'Debit Card'],
    priceRange: '€€',
    servesCuisine: 'French',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '123 Rue de la Boucherie',
      addressLocality: 'Paris',
      postalCode: '75001',
      addressRegion: 'Île-de-France',
      addressCountry: 'FR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 48.8566,
      longitude: 2.3522,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '12:30',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '15:00',
        closes: '19:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '08:00',
        closes: '19:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Sunday',
        opens: '08:00',
        closes: '12:30',
      },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Produits de Boucherie Halal',
      itemListElement: [
        {
          '@type': 'Offer',
          price: '28.00',
          priceCurrency: 'EUR',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '28.00',
            priceCurrency: 'EUR',
            unitCode: 'KGM'
          },
          itemOffered: {
            '@type': 'Product',
            name: 'Côte de Bœuf Halal',
            category: 'Meat',
            description: 'Pièce noble issue de nos meilleurs élevages halal'
          },
        },
        {
          '@type': 'Offer',
          price: '32.00',
          priceCurrency: 'EUR',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '32.00',
            priceCurrency: 'EUR',
            unitCode: 'KGM'
          },
          itemOffered: {
            '@type': 'Product',
            name: 'Agneau de Lait Halal',
            category: 'Meat',
            description: 'Tendreté exceptionnelle, élevé au lait maternel'
          },
        },
        {
          '@type': 'Offer',
          price: '15.00',
          priceCurrency: 'EUR',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '15.00',
            priceCurrency: 'EUR',
            unitCode: 'KGM'
          },
          itemOffered: {
            '@type': 'Product',
            name: 'Volailles Fermières Halal',
            category: 'Poultry',
            description: 'Poulets, canards et pintades élevés en plein air'
          },
        },
      ],
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '127',
      bestRating: '5',
      worstRating: '1'
    },
    review: [
      {
        '@type': 'Review',
        reviewRating: {
          '@type': 'Rating',
          ratingValue: '5',
          bestRating: '5'
        },
        author: {
          '@type': 'Person',
          name: 'Marie D.'
        },
        reviewBody: 'Excellente qualité de viande halal, service irréprochable depuis des années!'
      }
    ]
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Proposez-vous de la viande halal certifiée ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Oui, toutes nos viandes sont halal et certifiées. Nous respectons scrupuleusement les règles de l\'abattage halal et travaillons uniquement avec des fournisseurs certifiés.'
        }
      },
      {
        '@type': 'Question',
        name: 'Livrez-vous à domicile ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Nous proposons la livraison gratuite à domicile pour toute commande supérieure à 50€ dans un rayon de 10km autour de notre boutique.'
        }
      },
      {
        '@type': 'Question',
        name: 'D\'où proviennent vos viandes ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Nos viandes proviennent d\'élevages locaux français respectueux du bien-être animal. Nous privilégions les circuits courts et la traçabilité.'
        }
      },
      {
        '@type': 'Question',
        name: 'Quels sont vos horaires d\'ouverture ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Nous sommes ouverts du mardi au vendredi de 8h-12h30 et 15h-19h, le samedi de 8h à 19h non-stop, et le dimanche de 8h à 12h30.'
        }
      }
    ]
  };

  return (
    <html lang="fr">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#722F37" />
        <link rel="canonical" href="https://boucherie-artisanale.fr" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
