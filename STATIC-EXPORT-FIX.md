# Configuration mise à jour pour Static Export

## Problème résolu

Le projet avait une configuration mixte qui causait des conflits :
- `output: 'export'` dans `next.config.ts` (pour export statique)
- Middleware présent (incompatible avec export statique)
- Tentatives d'accès à `/api/content/` (APIs non disponibles en export statique)

## Solutions mises en place

### 1. Configuration Static Export pure

- **Middleware désactivé** : Sauvegardé dans `src/middleware.ts.backup`
- **Contenu statique** : Les fichiers JSON sont copiés dans `public/api/content/` et `public/content/`
- **Scripts mis à jour** : `npm start` lance maintenant un serveur statique

### 2. Hook useContent amélioré

Le hook `useContent` a été modifié pour :
- Essayer d'abord `/api/content/[file].json`
- En cas d'échec, utiliser le fallback `/content/[file].json`
- Afficher des warnings utiles en cas de problème

### 3. Scripts npm mis à jour

```bash
# Développement (copie le contenu puis lance le serveur de dev)
npm run dev

# Build (copie le contenu puis génère l'export statique)
npm run build

# Production (sert l'export statique)
npm start
# ou
npm run start:static

# Copier manuellement le contenu
npm run copy-content
```

## Structure des fichiers de contenu

```
public/
├── api/content/          # Pour compatibilité avec le hook useContent
│   ├── home.json
│   ├── products.json
│   ├── about.json
│   └── contact.json
└── content/              # Fallback direct
    ├── home.json
    ├── products.json
    ├── about.json
    └── contact.json
```

## Avantages de cette approche

✅ **Compatible avec l'hébergement statique** (Netlify, Vercel, GitHub Pages, etc.)
✅ **Performance optimale** (pas de serveur Node.js requis)
✅ **CDN-friendly** (tous les assets sont statiques)
✅ **Fallback robuste** (double source pour le contenu)
✅ **Build reproductible** (contenu copié automatiquement)

## Pour revenir à un serveur dynamique

Si vous voulez utiliser un serveur Node.js avec APIs et middleware :

1. Supprimer `output: 'export'` de `next.config.ts`
2. Restaurer le middleware : `mv src/middleware.ts.backup src/middleware.ts`
3. Créer de vraies routes API dans `src/app/api/content/[filename]/route.ts`
4. Changer le script start : `"start": "next start"`

## Tests

Le site est maintenant accessible sur :
- **Local** : http://localhost:3000
- **Contenu API** : http://localhost:3000/api/content/home.json
- **Contenu fallback** : http://localhost:3000/content/home.json
