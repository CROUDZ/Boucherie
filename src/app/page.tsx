"use client";

import React, { useState, useEffect } from "react";
import { withTRPCWrapper } from "@/trpc/client";
import dynamic from "next/dynamic";

const Loading = dynamic(() => import("@/app/loading"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      Chargement...
    </div>
  ),
});

const AdminWrapper = dynamic(() => import("@/components/admin/AdminWrapper"), {
  ssr: false,
  loading: () => <Loading />,
});

const AdminPanel = dynamic(() => import("@/components/admin/AdminPanel"), {
  ssr: false,
  loading: () => <Loading />,
});

const PageContent = dynamic(() => import("@/components/layout/PageContent"), {
  ssr: false,
  loading: () => <Loading />,
});

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

const Page = () => {
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("admin-authorized");
    if (savedAuth === "true") {
      setAuthorized(true);
    }
  }, []);

  if (adminMode && !authorized) {
    return <AdminPanel onAuthorize={() => setAuthorized(true)} />;
  }

  if (adminMode && authorized) {
    return (
      <AdminWrapper>
        <PageContent />
      </AdminWrapper>
    );
  }

  return <PageContent />;
};

export default withTRPCWrapper(Page);
