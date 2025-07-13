// Utilitaire pour charger le contenu de manière statique
// Compatible avec l'export statique Next.js

// Contenu statique intégré pour éviter les problèmes d'import
const staticContentData = {
    "home.json": {
      heroTitle: "Boucherie Artisanale de Qualité",
      heroSubtitle: "Des viandes d'exception depuis 1985",
      heroDescription:
        "Découvrez notre sélection de viandes fraîches, issues d'élevages locaux et respectueux du bien-être animal. Notre savoir-faire artisanal garantit une qualité exceptionnelle.",
      heroButtonText: "Découvrir nos produits",
    },
    "about.json": {
      title: "Notre Engagement Qualité",
      description:
        "Depuis trois générations, nous perpétuons la tradition de la boucherie artisanale en sélectionnant les meilleures viandes pour nos clients.",
      commitments: [
        {
          title: "Élevages Locaux",
          description:
            "Nos viandes proviennent exclusivement d'éleveurs partenaires de la région, garantissant fraîcheur et traçabilité.",
        },
        {
          title: "Savoir-faire Artisanal",
          description:
            "Chaque pièce est préparée avec soin par nos bouchers expérimentés, selon les méthodes traditionnelles.",
        },
        {
          title: "Qualité Premium",
          description:
            "Nous sélectionnons uniquement les meilleures pièces pour vous offrir une expérience gustative exceptionnelle.",
        },
      ],
    },
    "products.json": {
      title: "Nos Spécialités",
      description:
        "Découvrez notre sélection de viandes d'exception, préparées selon les règles de l'art.",
      items: [
        {
          name: "Côte de Bœuf",
          description:
            "Pièce noble issue de nos meilleurs élevages, parfaite pour vos repas de fête.",
          price: "À partir de 28€/kg",
        },
        {
          name: "Agneau de Lait",
          description:
            "Tendreté exceptionnelle garantie, élevé au lait maternel pendant 6 semaines.",
          price: "À partir de 32€/kg",
        },
        {
          name: "Volailles Fermières",
          description:
            "Poulets, canards et pintades élevés en plein air par nos producteurs locaux.",
          price: "À partir de 15€/kg",
        },
        {
          name: "Charcuterie Maison",
          description:
            "Pâtés, terrines et saucissons préparés dans notre laboratoire.",
          price: "À partir de 18€/kg",
        },
      ],
    },
    "contact.json": {
      title: "Nous Contacter",
      address: "123 Avenue de la République\n75011 Paris, France",
      phone: "01 23 45 67 89",
      email: "contact@boucherie-artisanale.fr",
      hours:
        "Lundi - Samedi : 8h00 - 19h30\nDimanche : 8h00 - 13h00\nFermé le lundi matin",
    },
  };
  
  // Type guard pour vérifier le type de contenu
  export function getStaticContent<T>(contentFile: string): T {
    const content =
      staticContentData[contentFile as keyof typeof staticContentData];
    if (!content) {
      throw new Error(`Unknown content file: ${contentFile}`);
    }
    return content as T;
  }
  
  // Fonction de fallback pour le côté client
  export async function loadContentClientSide<T>(
    contentFile: string,
  ): Promise<T> {
    try {
      // PRIORITÉ 1: Essayer de charger depuis /content/ d'abord (copié dans public)
      // C'est ici que se trouvent les dernières modifications sauvegardées
      let response = await fetch(`/content/${contentFile}`, {
        cache: "no-store", // Pas de cache pour toujours avoir la dernière version
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });
  
      if (response.ok) {
        console.log(
          `[BUILD SYNC] ✅ Contenu chargé depuis /content/${contentFile}`,
        );
        return (await response.json()) as T;
      }
  
      // PRIORITÉ 2: Fallback vers /api/content/ (si les routes API sont disponibles)
      response = await fetch(`/api/content/${contentFile}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });
  
      if (response.ok) {
        console.log(
          `[BUILD SYNC] ✅ Contenu chargé depuis /api/content/${contentFile}`,
        );
        return (await response.json()) as T;
      }
  
      throw new Error(
        `Failed to load content: ${contentFile} (${response.status})`,
      );
    } catch (error) {
      console.warn(
        `[BUILD SYNC] ⚠️ Échec du chargement dynamique de ${contentFile}, utilisation du contenu statique de fallback`,
        error,
      );
      // Retourner le contenu statique comme fallback final
      return getStaticContent<T>(contentFile);
    }
  }