import { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Boucherie Artisanale Paris - Viandes Halal d'Exception",
    short_name: "Boucherie Artisanale",
    description:
      "Boucherie artisanale halal à Paris depuis 1985. Viandes fraîches d'exception, livraison gratuite.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#722F37",
    orientation: "portrait",
    scope: "/",
    lang: "fr",
    categories: ["food", "business"],
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
