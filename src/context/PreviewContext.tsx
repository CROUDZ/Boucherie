"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type PreviewMode = "edit" | "preview";

interface PreviewContextType {
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
}

const PreviewContext = createContext<PreviewContextType | undefined>(undefined);

export const PreviewProvider = ({ children }: { children: ReactNode }) => {
  const [previewMode, setPreviewMode] = useState<PreviewMode>("edit");

  return (
    <PreviewContext.Provider value={{ previewMode, setPreviewMode }}>
      {children}
    </PreviewContext.Provider>
  );
};

// context/PreviewContext.tsx
export const usePreviewContext = () => {
  const context = useContext(PreviewContext);
  if (!context) {
    if (typeof window === "undefined") {
      // On est en build statique / server-side, renvoyer un fallback safe
      return {
        previewMode: "preview" as const,
        setPreviewMode: () => {},
      };
    }

    throw new Error("usePreviewContext must be used within PreviewProvider");
  }
  return context;
};

