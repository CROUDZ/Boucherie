// Gestionnaire de contenu temporaire pour Vercel
// Gère les modifications en mémoire côté client

interface TemporaryChange {
  file: string;
  field: string;
  value: any;
  timestamp: number;
}

class VercelContentManager {
  private changes: Map<string, TemporaryChange> = new Map();
  private listeners: Set<(changes: Map<string, TemporaryChange>) => void> =
    new Set();

  // Ajouter une modification temporaire
  addChange(file: string, field: string, value: any): void {
    const key = `${file}.${field}`;
    const change: TemporaryChange = {
      file,
      field,
      value,
      timestamp: Date.now(),
    };

    this.changes.set(key, change);
    this.notifyListeners();

    // Stocker dans sessionStorage pour persistance lors du rafraîchissement
    try {
      sessionStorage.setItem(
        "vercel-temp-changes",
        JSON.stringify(Array.from(this.changes.entries())),
      );
    } catch (error) {
      console.warn(
        "Impossible de sauvegarder les changements temporaires:",
        error,
      );
    }
  }

  // Obtenir la valeur d'un champ avec les modifications temporaires appliquées
  getValue(file: string, field: string, originalValue: any): any {
    const key = `${file}.${field}`;
    const change = this.changes.get(key);
    return change ? change.value : originalValue;
  }

  // Appliquer toutes les modifications temporaires à un objet de contenu
  applyChanges(file: string, originalContent: any): any {
    if (!originalContent) return originalContent;

    const modifiedContent = { ...originalContent };

    for (const [key, change] of this.changes) {
      if (change.file === file) {
        // Gérer les champs imbriqués (ex: "hero.title")
        const fieldParts = change.field.split(".");
        let current = modifiedContent;

        for (let i = 0; i < fieldParts.length - 1; i++) {
          if (!current[fieldParts[i]]) {
            current[fieldParts[i]] = {};
          }
          current = current[fieldParts[i]];
        }

        current[fieldParts[fieldParts.length - 1]] = change.value;
      }
    }

    return modifiedContent;
  }

  // Obtenir toutes les modifications pour un fichier
  getChangesForFile(file: string): TemporaryChange[] {
    return Array.from(this.changes.values()).filter(
      (change) => change.file === file,
    );
  }

  // Vérifier si des modifications existent
  hasChanges(): boolean {
    return this.changes.size > 0;
  }

  // Vérifier si un fichier a des modifications
  hasChangesForFile(file: string): boolean {
    return this.getChangesForFile(file).length > 0;
  }

  // Effacer toutes les modifications
  clearChanges(): void {
    this.changes.clear();
    this.notifyListeners();

    try {
      sessionStorage.removeItem("vercel-temp-changes");
    } catch (error) {
      console.warn(
        "Impossible de supprimer les changements temporaires:",
        error,
      );
    }
  }

  // Effacer les modifications d'un fichier spécifique
  clearChangesForFile(file: string): void {
    for (const [key, change] of this.changes) {
      if (change.file === file) {
        this.changes.delete(key);
      }
    }
    this.notifyListeners();

    try {
      sessionStorage.setItem(
        "vercel-temp-changes",
        JSON.stringify(Array.from(this.changes.entries())),
      );
    } catch (error) {
      console.warn(
        "Impossible de sauvegarder les changements temporaires:",
        error,
      );
    }
  }

  // Charger les modifications depuis sessionStorage
  loadFromStorage(): void {
    try {
      const stored = sessionStorage.getItem("vercel-temp-changes");
      if (stored) {
        const entries = JSON.parse(stored);
        this.changes = new Map(entries);
        this.notifyListeners();
      }
    } catch (error) {
      console.warn("Impossible de charger les changements temporaires:", error);
      this.changes.clear();
    }
  }

  // Écouter les changements
  subscribe(
    listener: (changes: Map<string, TemporaryChange>) => void,
  ): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Notifier les écouteurs
  private notifyListeners(): void {
    for (const listener of this.listeners) {
      listener(new Map(this.changes));
    }
  }

  // Obtenir toutes les modifications
  getAllChanges(): Map<string, TemporaryChange> {
    return new Map(this.changes);
  }

  // Obtenir un résumé des modifications
  getChangesSummary(): { file: string; changes: number }[] {
    const summary = new Map<string, number>();

    for (const change of this.changes.values()) {
      summary.set(change.file, (summary.get(change.file) || 0) + 1);
    }

    return Array.from(summary.entries()).map(([file, changes]) => ({
      file,
      changes,
    }));
  }
}

// Instance singleton
export const vercelContentManager = new VercelContentManager();

// Charger les modifications au démarrage (côté client uniquement)
if (typeof window !== "undefined") {
  vercelContentManager.loadFromStorage();
}

export default vercelContentManager;
