import type { Metadata } from "next";
import { AdminApp } from "@/components/admin";

export const metadata: Metadata = {
  title: "Administration - Boucherie",
  description: "Interface d'administration du site",
  robots: "noindex, nofollow",
};

export default function AdminPage() {
  return <AdminApp />;
}
