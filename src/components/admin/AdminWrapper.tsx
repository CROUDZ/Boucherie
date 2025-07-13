"use client";

import React, { useState } from "react";
import { PreviewProvider, usePreviewContext } from "@/context/PreviewContext";

interface AdminWrapperProps {
  children: React.ReactNode;
}

function AdminMenu() {
  const [open, setOpen] = useState(false);
  const { previewMode, setPreviewMode } = usePreviewContext();

  const handleMode = () => {
    setPreviewMode(previewMode === "edit" ? "preview" : "edit");
  };

  const handleBuild = () => {
  };

  const handleDownload = () => {
  };

  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 1000 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={() => setOpen((v) => !v)}
          style={{
            background: "#222",
            color: "#fff",
            borderRadius: "50%",
            width: 40,
            height: 40,
            border: "none",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            cursor: "pointer",
            fontSize: 24,
          }}
          title="Menu admin"
        >
          {open ? "✖" : "⚙️"}
        </button>
      </div>
      {open && (
        <div
          style={{
            marginTop: 8,
            background: "#fff",
            borderRadius: 12,
            boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
            padding: 16,
            minWidth: 220,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            alignItems: "stretch",
          }}
        >
          <button onClick={handleMode}>Mode : {previewMode}</button>
          <button onClick={handleBuild}>Construire le site</button>
          <button onClick={handleDownload}>Télécharger le build</button>
        </div>
      )}
    </div>
  );
}

export default function AdminWrapper({ children }: AdminWrapperProps) {
  return (
    <PreviewProvider>
      <AdminMenu />
      {children}
    </PreviewProvider>
  );
}
