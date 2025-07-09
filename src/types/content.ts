export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  heroButtonText: string;
}

export interface AboutContent {
  title: string;
  description: string;
  commitments: Array<{
    title: string;
    description: string;
  }>;
}

export interface ProductsContent {
  title: string;
  description: string;
  items: Array<{
    name: string;
    description: string;
    price: string;
  }>;
}

export interface ContactContent {
  title: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
}
