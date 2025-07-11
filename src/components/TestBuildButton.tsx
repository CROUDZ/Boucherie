"use client";

import React from "react";
import { useAdmin } from "@/contexts/AdminContext";

export default function TestBuildButton() {
  const { setHasUnsavedChanges, hasUnsavedChanges, addNotification } =
    useAdmin();

  const triggerBuildPopup = () => {
    setHasUnsavedChanges(true);
    addNotification({
      type: "info",
      title: "Test Build",
      message: "Popup de build déclenchée manuellement",
    });
  };

  const resetChanges = () => {
    setHasUnsavedChanges(false);
    addNotification({
      type: "success",
      title: "Reset",
      message: "Changements réinitialisés",
    });
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-2">
      <button
        onClick={triggerBuildPopup}
        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm shadow-lg"
      >
        🧪 Test Build Popup
      </button>
      <button
        onClick={resetChanges}
        className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium text-sm shadow-lg"
      >
        🔄 Reset Changes
      </button>
      <div className="text-xs text-gray-600 bg-white p-2 rounded shadow">
        hasUnsavedChanges: {hasUnsavedChanges.toString()}
      </div>
    </div>
  );
}
