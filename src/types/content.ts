export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  heroButtonText: string;
  heroImage?: string;
  featuredImage?: string;
}

export interface AboutContent {
  title: string;
  description: string;
  aboutImage?: string;
  teamImage?: string;
  commitments: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
  promiseTitle?: string;
  promiseDescription?: string;
  stat1Value?: string;
  stat1Label?: string;
  stat2Value?: string;
  stat2Label?: string;
  stat3Value?: string;
  stat3Label?: string;
}

export interface ProductsContent {
  title: string;
  description: string;
  productsImage?: string;
  items: Array<{
    name: string;
    description: string;
    price: string;
    image?: string;
  }>;
}

export interface ContactContent {
  title: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  contactImage?: string;
  mapImage?: string;
}
