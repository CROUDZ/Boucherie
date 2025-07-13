import type { Metadata } from "next";
import { AdminApp } from "@/components/admin";
import { FEATURES } from "@/lib/app-config";

export const metadata: Metadata = {
  title: "Administration - Boucherie",
  description: "Interface d'administration du site",
  robots: "noindex, nofollow",
};

export default function AdminPage() {
  // En mode export statique, ne pas charger les composants admin
  if (!FEATURES.ADMIN_ENABLED) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Administration indisponible
          </h1>
          <p className="text-gray-600">
            Cette page n'est disponible qu'en mode développement.
          </p>
        </div>
      </div>
    );
  }

  return <AdminApp />;
}
