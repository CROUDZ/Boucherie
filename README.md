# Boucherie Artisanale - Site Web

Site web moderne et optimisé pour une boucherie artisanale halal.

## 🚀 Fonctionnalités

- **Design moderne et responsive** - Interface élégante qui s'adapte à tous les écrans
- **Performance optimisée** - Temps de chargement rapides et animations fluides
- **Mode admin intégré** - Gestion du contenu via interface web sécurisée
- **SEO optimisé** - Structure parfaite pour le référencement naturel
- **Accessibilité** - Respect des standards d'accessibilité web

## 🛠️ Technologies

- **Next.js 15** - Framework React moderne
- **TypeScript** - Typage statique pour plus de robustesse
- **Tailwind CSS** - Framework CSS utilitaire
- **Framer Motion** - Animations fluides et performantes
- **Netlify Identity** - Authentification sécurisée pour l'admin

## 📦 Installation

```bash
# Installation des dépendances
npm install

# Lancement en mode développement
npm run dev

# Build de production
npm run build
```

## 🏗️ Scripts disponibles

- `npm run dev` - Serveur de développement
- `npm run dev:admin` - Mode développement avec interface admin
- `npm run build` - Build de production
- `npm run build:admin` - Build avec interface admin
- `npm run start` - Serveur de production
- `npm run clean` - Nettoyage des fichiers temporaires
- `npm run lint` - Vérification du code
- `npm run format` - Formatage automatique du code

## 🎨 Structure du projet

```
src/
├── app/                 # Pages Next.js App Router
├── components/          # Composants React réutilisables
├── hooks/              # Hooks personnalisés
├── lib/                # Utilitaires et configuration
├── styles/             # Fichiers CSS globaux
└── types/              # Types TypeScript

content/                # Contenu du site (JSON)
public/                 # Assets statiques
```

## 🔧 Configuration

Le site est configuré pour fonctionner de manière optimale avec :

- **Export statique** pour des performances maximales
- **Images optimisées** avec chargement lazy
- **Prefetch automatique** des ressources critiques
- **Compression gzip/brotli** via Netlify
- **Cache intelligent** des assets

## 📱 Responsive Design

Le site est entièrement responsive et optimisé pour :

- 📱 Mobile (320px+)
- 📱 Tablette (768px+)
- 💻 Desktop (1024px+)
- 🖥️ Large Desktop (1440px+)

## 🚀 Déploiement

Le site est optimisé pour un déploiement sur Netlify avec :

- Build automatique depuis Git
- Redirections et headers configurés
- Interface admin sécurisée
- CDN mondial pour des performances optimales

---

_Développé avec ❤️ pour offrir la meilleure expérience utilisateur_
