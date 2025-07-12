"use client";

import { AdminProvider } from "@/contexts/AdminContext";
import { useAuth } from "@/hooks/useAuth";
import dynamic from "next/dynamic";
import ErrorBoundary from "./ErrorBoundary";
import { FEATURES } from "@/lib/app-config";

// Composants admin avec lazy loading
const AdminMenu = dynamic(() => import("./AdminMenu"), {
  loading: () => null,
  ssr: false,
});

const NotificationManager = dynamic(() => import("./NotificationManager"), {
  loading: () => null,
  ssr: false,
});

const BeforeUnloadHandler = dynamic(() => import("./BeforeUnloadHandler"), {
  loading: () => null,
  ssr: false,
});

const PlatformWarning = dynamic(() => import("./NetlifyWarning"), {
  loading: () => null,
  ssr: false,
});

const NetlifyRebuildButton = dynamic(() => import("./NetlifyRebuildButton"), {
  loading: () => null,
  ssr: false,
});

interface AdminWrapperProps {
  children: React.ReactNode;
}

function AdminContent({ children }: AdminWrapperProps) {
  // PRIORITÉ ABSOLUE : Si l'admin est désactivé ou en mode statique, retourner seulement les enfants
  if (!FEATURES.ADMIN_ENABLED || !FEATURES.EDITING_ENABLED) {
    return <>{children}</>;
  }

  const { isAuthenticated } = useAuth();

  return (
    <>
      {children}
      {isAuthenticated && (
        <>
          <AdminMenu />
          <NotificationManager />
          <BeforeUnloadHandler />
          <PlatformWarning />
          <NetlifyRebuildButton />
        </>
      )}
    </>
  );
}

export default function AdminWrapper({ children }: AdminWrapperProps) {
  // Si l'admin est complètement désactivé, retourner seulement les enfants sans contexte
  if (!FEATURES.ADMIN_ENABLED) {
    return <>{children}</>;
  }

  return (
    <ErrorBoundary>
      <AdminProvider>
        <AdminContent>{children}</AdminContent>
      </AdminProvider>
    </ErrorBoundary>
  );
}
