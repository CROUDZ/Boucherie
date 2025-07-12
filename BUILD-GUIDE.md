# Guide de Build - Boucherie Artisanale

## Scripts disponibles

### Mode Développement

#### `npm run dev`
- Build de développement standard
- Mode admin **désactivé**
- API routes **indisponibles**
- Hot reload activé

#### `npm run dev:admin`
- Build de développement avec mode admin
- Mode admin **activé** (`NEXT_PUBLIC_ADMIN_MODE=true`)
- API routes **disponibles** pour l'édition de contenu
- Interface d'administration accessible
- Hot reload activé

### Mode Production

#### `npm run build`
- Build de production standard
- Export statique activé
- Mode admin **désactivé**
- Génère un dossier `out/` avec les fichiers statiques

#### `npm run build:admin`
- Build de production avec mode admin
- Mode admin **activé**
- API routes **disponibles**
- Non statique (nécessite un serveur Node.js)

#### `npm run build:static` ⭐
- **Build de production statique recommandé**
- Mode admin **complètement désactivé**
- API routes **exclues** du build
- Génère un dossier `out/` optimisé sans fonctionnalités d'édition
- **Prêt pour déploiement statique** (Netlify, Vercel, etc.)

### Scripts utilitaires

#### `npm start`
- Sert le contenu du dossier `out/` en local
- Utilise le serveur statique `serve`
- Port 3000 par défaut

#### `npm run clean`
- Supprime les dossiers de cache (`.next`, `out`, `node_modules/.cache`)

#### `npm run copy-content`
- Copie les fichiers JSON de contenu vers `public/`

## Processus de Build Statique

Le script `build:static` effectue les étapes suivantes :

1. **Nettoyage** : Supprime les fichiers de cache
2. **Copie du contenu** : Copie les fichiers de configuration
3. **Pré-build** : Sauvegarde temporairement les routes API
4. **Build Next.js** : Génère les fichiers statiques sans les API
5. **Post-build** : 
   - Restaure les routes API pour le développement
   - Supprime les routes API du dossier `out/`
   - Crée un fichier `_redirects` pour bloquer l'accès aux API
   - Affiche les statistiques du build

## Structure du dossier `out/`

Après un `npm run build:static`, le dossier `out/` contient :

```
out/
├── _next/           # Assets optimisés de Next.js
├── content/         # Fichiers JSON de contenu
├── fonts/           # Polices web
├── uploads/         # Images uploadées
├── _redirects       # Règles de redirection (Netlify)
├── index.html       # Page d'accueil
├── 404.html         # Page d'erreur
├── manifest.webmanifest
├── robots.txt
└── sitemap.xml
```

## Variables d'environnement

- `NEXT_PUBLIC_ADMIN_MODE`: Active/désactive le mode admin
- `FORCE_STATIC_EXPORT`: Force l'export statique
- `NODE_ENV`: Environnement (development/production)

## Déploiement

### Pour un site statique (recommandé)
```bash
npm run build:static
# Le dossier out/ est prêt pour le déploiement
```

### Pour un serveur avec fonctionnalités admin
```bash
npm run build:admin
# Nécessite un environnement Node.js
```

## Sécurité

En mode statique (`build:static`) :
- ✅ Aucune route API accessible
- ✅ Aucune fonctionnalité d'édition
- ✅ Contenu statique uniquement
- ✅ Performance optimale
- ✅ Sécurité maximale

En mode admin (`build:admin` ou `dev:admin`) :
- ⚠️ Routes API exposées
- ⚠️ Fonctionnalités d'édition actives
- ⚠️ Nécessite authentification Netlify Identity
- ⚠️ À utiliser uniquement en environnement sécurisé
