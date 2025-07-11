"use client";

import { AdminProvider } from "@/contexts/AdminContext";
import { useAuth } from "@/hooks/useAuth";
import dynamic from "next/dynamic";
import ErrorBoundary from "./admin/ErrorBoundary";

// Composants admin avec lazy loading
const AdminMenu = dynamic(() => import("@/components/AdminMenu"), {
  loading: () => null,
  ssr: false,
});

const NotificationManager = dynamic(
  () => import("@/components/admin/NotificationManager"),
  {
    loading: () => null,
    ssr: false,
  },
);

const BeforeUnloadHandler = dynamic(
  () => import("@/components/admin/BeforeUnloadHandler"),
  {
    loading: () => null,
    ssr: false,
  },
);

interface AdminWrapperProps {
  children: React.ReactNode;
}

function AdminContent({ children }: AdminWrapperProps) {
  const { isAuthenticated } = useAuth();

  return (
    <>
      {children}
      {isAuthenticated && (
        <>
          <AdminMenu />
          <NotificationManager />
          <BeforeUnloadHandler />
        </>
      )}
    </>
  );
}

export default function AdminWrapper({ children }: AdminWrapperProps) {
  return (
    <ErrorBoundary>
      <AdminProvider>
        <AdminContent>{children}</AdminContent>
      </AdminProvider>
    </ErrorBoundary>
  );
}
