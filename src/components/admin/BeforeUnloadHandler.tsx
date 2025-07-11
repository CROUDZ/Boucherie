"use client";

import { useEffect } from "react";
import { useAdmin } from "@/contexts/AdminContext";

export default function BeforeUnloadHandler() {
  const { hasUnsavedChanges } = useAdmin();

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        event.preventDefault();
        event.returnValue =
          "Vous avez des modifications non sauvegardées. Êtes-vous sûr de vouloir quitter cette page ?";
        return event.returnValue;
      }
    };

    const handlePopState = (event: PopStateEvent) => {
      if (hasUnsavedChanges) {
        const confirmNavigation = window.confirm(
          "Vous avez des modifications non sauvegardées. Êtes-vous sûr de vouloir quitter cette page ?",
        );

        if (!confirmNavigation) {
          // Restore the current state
          window.history.pushState(null, "", window.location.href);
        }
      }
    };

    if (hasUnsavedChanges) {
      window.addEventListener("beforeunload", handleBeforeUnload);
      window.addEventListener("popstate", handlePopState);
    }

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [hasUnsavedChanges]);

  return null;
}
