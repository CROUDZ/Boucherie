# 🚀 Guide de déploiement Netlify - Résolution de l'erreur "publish directory"

## Problème résolu
L'erreur `Your publish directory cannot be the same as the base directory of your site` est causée par une mauvaise configuration dans l'interface Netlify.

## Actions requises dans l'interface Netlify

### 1. Aller dans Site Settings > Build & deploy > Build settings

### 2. Configurer ces paramètres EXACTEMENT :
```
Build command: npm run build
Publish directory: (LAISSER COMPLÈTEMENT VIDE)
```

### 3. Variables d'environnement (optionnel mais recommandé)
Dans Site Settings > Environment variables, ajouter :
```
NODE_VERSION = 18
```

## Pourquoi cette configuration ?

- ✅ Le plugin `@netlify/plugin-nextjs` gère automatiquement le répertoire de publication
- ✅ Laisser "Publish directory" vide permet au plugin de faire son travail
- ✅ Le plugin optimise automatiquement le déploiement Next.js

## Structure finale des fichiers

✅ `netlify.toml` - Configuration minimaliste
✅ `public/_redirects` - Redirections de secours
✅ `.nvmrc` - Version Node.js fixée

## Test local avant déploiement
```bash
npm run build  # Doit réussir sans erreur
```

## Si le problème persiste
1. Supprimer complètement le site sur Netlify
2. Recréer le site avec les paramètres corrects
3. Ou utiliser Netlify CLI : `netlify deploy --prod`
