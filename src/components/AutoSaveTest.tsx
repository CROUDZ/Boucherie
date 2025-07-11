"use client";

import React, { useState } from "react";
import { useAdmin } from "@/contexts/AdminContext";

export default function AutoSaveTest() {
  const [testValue, setTestValue] = useState("");
  const { hasUnsavedChanges, setHasUnsavedChanges, autoSave, isSaving } =
    useAdmin();

  const handleChange = (value: string) => {
    setTestValue(value);
    if (!hasUnsavedChanges) {
      setHasUnsavedChanges(true);
    }
  };

  const triggerUnsavedChanges = () => {
    setHasUnsavedChanges(true);
  };

  const clearUnsavedChanges = () => {
    setHasUnsavedChanges(false);
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 bg-white p-4 rounded-lg shadow-lg border max-w-sm">
      <h3 className="font-bold text-sm mb-3">Test Sauvegarde</h3>

      <div className="space-y-2 text-xs">
        <div>
          <strong>Sauvegarde:</strong>{" "}
          {autoSave ? "✅ AUTO (désactivée)" : "❌ MANUELLE UNIQUEMENT"}
        </div>
        <div>
          <strong>Has Changes:</strong> {hasUnsavedChanges ? "⚠️ YES" : "✅ NO"}
        </div>
        <div>
          <strong>Is Saving:</strong> {isSaving ? "💾 YES" : "⏸️ NO"}
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <input
          type="text"
          value={testValue}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Tapez pour tester..."
          className="w-full px-2 py-1 border rounded text-xs"
        />

        <div className="flex gap-1">
          <button
            onClick={triggerUnsavedChanges}
            className="px-2 py-1 bg-orange-500 text-white rounded text-xs"
          >
            Trigger Changes
          </button>
          <button
            onClick={clearUnsavedChanges}
            className="px-2 py-1 bg-green-500 text-white rounded text-xs"
          >
            Clear Changes
          </button>
        </div>
      </div>
    </div>
  );
}
