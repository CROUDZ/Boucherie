import React from "react";

interface AdminControlsProps {
  onAddItem?: () => void;
  onRemoveItem?: (index: number) => void;
  itemCount?: number;
  label?: string;
  saving?: boolean;
}

export default function AdminControls({
  onAddItem,
  onRemoveItem,
  itemCount = 0,
  label = "Élément",
  saving = false,
}: AdminControlsProps) {
  return (
    <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between">
        <h4 className="text-purple-800 font-semibold">
          Gestion des {label}s ({itemCount})
        </h4>
        <div className="flex gap-2">
          {onAddItem && (
            <button
              onClick={onAddItem}
              disabled={saving}
              className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:opacity-50"
            >
              ➕ Ajouter
            </button>
          )}
          {onRemoveItem && itemCount > 0 && (
            <button
              onClick={() => onRemoveItem(itemCount - 1)}
              disabled={saving}
              className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 disabled:opacity-50"
            >
              ➖ Supprimer le dernier
            </button>
          )}
        </div>
      </div>
      <p className="text-purple-600 text-xs mt-2">
        Utilisez ces boutons pour ajouter ou supprimer des {label.toLowerCase()}
        s
      </p>
    </div>
  );
}
