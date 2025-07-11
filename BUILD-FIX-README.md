# Résolution des problèmes de build Next.js

## Problèmes résolus

### 1. Erreur "Html should not be imported outside of pages/\_document"

**Cause :** Conflit entre App Router et Pages Router dans Next.js 15

**Solution :**

- Suppression des conflits Pages Router
- Configuration Next.js optimisée pour App Router uniquement
- Pages d'erreur personnalisées dans `/src/app/`

### 2. Erreur "Cannot find module './447.js'"

**Cause :** Cache corrompu de webpack et modules fantômes

**Solution :**

- Script de nettoyage complet (`clean-build.sh`)
- Nettoyage du cache avant chaque build
- Configuration webpack optimisée

### 3. Échec du build statique

**Cause :** Configuration incomplète pour l'export statique

**Solution :**

- Variable d'environnement `FORCE_STATIC_EXPORT=true`
- Désactivation des API routes incompatibles
- Middleware conditionnel

### 4. Erreur "TypeError: Failed to fetch" lors du téléchargement de build

**Cause :** L'API de build tuait le processus Next.js pendant l'exécution, interrompant la connexion HTTP

**Solution :**

- Suppression de la commande `pkill` qui tuait le processus serveur
- Timeout étendu pour les builds longs (10 minutes)
- Gestion d'erreur améliorée côté client
- Détection des connexions interrompues

## Scripts de résolution

### Nettoyage complet

```bash
./clean-build.sh
```

### Test de build

```bash
./test-build.sh
```

### Nettoyage rapide

```bash
npm run clean
```

## Commandes recommandées

### Après toute erreur de build :

1. `./clean-build.sh`
2. `npm run dev:admin`

### Pour tester le build statique :

1. `./test-build.sh`

### Si problème persistant :

1. `./clean-build.sh --full` (réinstalle node_modules)

## Configuration Next.js

Le fichier `next.config.ts` a été optimisé pour :

- App Router uniquement
- Export statique conditionnel
- Optimisation webpack des chunks
- Résolution de modules propre

## Pages d'erreur

- `/src/app/error.tsx` - Erreurs générales
- `/src/app/global-error.tsx` - Erreurs globales
- `/src/app/500.tsx` - Erreurs serveur
- `/src/app/not-found.tsx` - Pages introuvables

## Note importante

Le site doit être relancé complètement après chaque build pour éviter les conflits de cache.

## 🚀 Utilisation pratique

### Workflow recommandé pour éviter les erreurs :

1. **Avant de commencer le travail :**

   ```bash
   ./clean-build.sh
   npm run dev:admin
   ```

2. **Après des modifications importantes :**

   ```bash
   # Test du build statique
   ./test-build.sh
   ```

3. **En cas d'erreur de build depuis l'interface admin :**
   - L'API gère maintenant automatiquement les timeouts
   - Les erreurs sont affichées clairement
   - Le serveur ne se tue plus pendant l'opération

4. **Pour tester l'API de build manuellement :**
   ```bash
   ./test-api-build.sh
   ```

### Messages d'erreur et solutions :

| Erreur                          | Cause                    | Solution                           |
| ------------------------------- | ------------------------ | ---------------------------------- |
| `Html should not be imported`   | Conflit App/Pages Router | Automatiquement corrigé            |
| `Cannot find module './447.js'` | Cache corrompu           | `./clean-build.sh`                 |
| `TypeError: Failed to fetch`    | Connexion interrompue    | Automatiquement gérée              |
| Site blanc après build          | Cache non nettoyé        | Redémarrer avec `./clean-build.sh` |

## ✅ Résumé des corrections appliquées

**Problèmes initiaux :**

1. ❌ `Error: <Html> should not be imported outside of pages/_document`
2. ❌ `Error: Cannot find module './447.js'`
3. ❌ Site inaccessible après génération de build
4. ❌ `TypeError: Failed to fetch` lors du téléchargement de build

**Solutions implémentées :**

1. ✅ Configuration Next.js optimisée pour App Router uniquement
2. ✅ Nettoyage automatique du cache avant chaque build
3. ✅ Pages d'erreur personnalisées (`error.tsx`, `global-error.tsx`, `500.tsx`)
4. ✅ Suppression des commandes dangereuses dans l'API build
5. ✅ Gestion d'erreur robuste avec timeouts étendus
6. ✅ Scripts de maintenance automatisés

**Nouveaux scripts disponibles :**

- `./clean-build.sh` - Nettoyage complet
- `./test-build.sh` - Test de build statique
- `./test-api-build.sh` - Test de l'API de build
- `npm run clean` - Nettoyage rapide
