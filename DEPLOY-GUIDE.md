# Guide de Déploiement - Boucherie

## 🏗️ Configuration

L'application est configurée pour un **export statique** avec Next.js, optimisée pour Netlify.

## 📝 Scripts Disponibles

### Développement
```bash
npm run dev          # Démarrage en mode développement
```

### Production Locale
```bash
npm run build        # Construction de l'application
npm start           # Démarrage local (équivalent à start:static)
npm run preview     # Build + Start en une commande
```

### Tests et Vérifications
```bash
npm run test:netlify # Vérifier la compatibilité Netlify
npm run lint        # Vérifier le code
```

### Maintenance
```bash
npm run clean       # Nettoyer tous les builds
npm run optimize    # Clean + Install + Build complet
```

## 🚀 Déploiement Netlify

### Configuration Automatique
Le fichier `netlify.toml` est configuré pour :
- **Build command**: `npm run build`
- **Publish directory**: `out`
- **Redirections** pour le CMS Admin
- **Headers de performance**
- **Cache optimisé**

### Étapes de Déploiement
1. **Push vers votre repository Git**
2. **Connecter le repository à Netlify**
3. **Configuration automatique** (grâce à `netlify.toml`)
4. **Déploiement automatique** à chaque commit

### Variables d'Environnement
Aucune variable spéciale requise - l'application fonctionne en mode statique.

## 📁 Structure de Build

Après `npm run build`, le dossier `out/` contient :
- `index.html` - Page principale
- `_next/` - Assets Next.js optimisés
- `api/content/` - Fichiers JSON pour le contenu
- `content/` - Copie des fichiers de contenu
- Autres assets statiques

## ✅ Tests de Fonctionnement

### Local
```bash
npm run build
npm run test:netlify
npm start
# Ouvrir http://localhost:3000
```

### Vérifications
- ✅ Page se charge correctement
- ✅ Contenu dynamique affiché
- ✅ Assets optimisés
- ✅ Responsive design
- ✅ Performance optimisée

## 🔧 Troubleshooting

### Erreur "Could not find a production build"
**Solution**: Utilisez `npm start` (qui lance `start:static`) au lieu de `next start`

### Contenu non affiché
**Solution**: Vérifiez que `npm run copy-content` s'exécute bien dans le build

### Problèmes de cache
**Solution**: Utilisez `npm run clean && npm run build`

## 📊 Performance

L'application est optimisée pour :
- **Bundle splitting** automatique
- **Images optimisées** (WebP/AVIF)
- **Compression** activée
- **Cache headers** configurés
- **Critical CSS** inline

## 🎯 Commandes Utiles

```bash
# Cycle complet de développement
npm run clean && npm install && npm run build && npm start

# Test avant déploiement
npm run build && npm run test:netlify

# Analyse des performances
npm run speed-test
```

Votre application est maintenant **100% compatible** avec Netlify et fonctionne parfaitement en local ! 🎉
