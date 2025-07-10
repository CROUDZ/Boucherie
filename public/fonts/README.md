# Polices Web Optimisées

## Installation de la police Inter Variable

Pour de meilleures performances et une typographie optimale, remplacez le fichier placeholder `inter-var.woff2` par la vraie police :

1. **Télécharger Inter Variable :**
   - Aller sur : https://github.com/rsms/inter/releases
   - Télécharger `Inter-x.x.zip`
   - Extraire le fichier `Inter-Variable.woff2` depuis `/fonts/`

2. **Installation :**

   ```bash
   # Renommer et copier le fichier
   cp Inter-Variable.woff2 public/fonts/inter-var.woff2
   ```

3. **Vérification :**
   - Le fichier doit faire environ 600-800KB
   - Le placeholder actuel est un fichier vide

## Alternative Google Fonts

Si vous préférez utiliser Google Fonts (chargement réseau), modifiez `src/app/layout.tsx` pour retirer les preloads locaux.
