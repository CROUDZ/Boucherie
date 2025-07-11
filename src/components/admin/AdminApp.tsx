"use client";

import { useAuth } from "@/hooks/useAuth";
import { AdminProvider } from "@/contexts/AdminContext";
import AdminDashboard from "./AdminDashboard";
import LoginForm from "./LoginForm";
import BeforeUnloadHandler from "./BeforeUnloadHandler";
import ErrorBoundary from "./ErrorBoundary";

export default function AdminApp() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">
            Vérification de l'authentification...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <LoginForm />;
  }

  return (
    <ErrorBoundary>
      <AdminProvider>
        <BeforeUnloadHandler />
        <AdminDashboard />
      </AdminProvider>
    </ErrorBoundary>
  );
}
