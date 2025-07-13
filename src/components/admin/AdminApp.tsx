"use client";

import { useAuth } from "@/hooks/useAuth";
import { AdminProvider } from "@/contexts/AdminContext";
import AdminDashboard from "./AdminDashboard";
import LoginForm from "./LoginForm";
import BeforeUnloadHandler from "./BeforeUnloadHandler";
import ErrorBoundary from "./ErrorBoundary";

export default function AdminApp() {
  const { user, loading, isAuthenticated } = useAuth();

  console.log(
    "🔍 AdminApp render - loading:",
    loading,
    "isAuthenticated:",
    isAuthenticated,
    "user:",
    user,
  );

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
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Administration
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Connectez-vous pour gérer le contenu du site
          </p>
        </div>
        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <LoginForm />
          </div>
        </div>
      </div>
    );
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
