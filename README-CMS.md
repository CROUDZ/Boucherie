# Boucherie - Site Vitrine avec Netlify CMS

Ce projet est un site vitrine Next.js avec Netlify CMS intégré pour permettre la modification facile du contenu.

## 🚀 Déploiement sur Netlify

### 1. Préparer le repository Git

```bash
git add .
git commit -m "Initial commit with Netlify CMS"
git push origin main
```

### 2. Déployer sur Netlify

1. Connectez-vous sur [Netlify](https://app.netlify.com)
2. Cliquez sur "New site from Git"
3. Sélectionnez votre repository GitHub
4. Configuration de build :
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
   - **Node version**: 18

### 3. Activer Git Gateway

1. Dans votre dashboard Netlify, allez dans **Settings** > **Identity**
2. Activez **Identity** si ce n'est pas fait
3. Dans **Settings** > **Identity** > **Services**, activez **Git Gateway**
4. Dans **Registration preferences**, sélectionnez "Invite only"

### 4. Inviter des utilisateurs

1. Allez dans **Identity** > **Users**
2. Cliquez sur "Invite users"
3. Ajoutez l'email du client qui doit pouvoir modifier le contenu
4. L'utilisateur recevra un email d'invitation

### 5. Accéder au CMS

Une fois déployé, le CMS sera accessible à l'adresse :
```
https://votre-site.netlify.app/admin
```

## 📝 Modification du contenu

Le contenu du site est stocké dans le dossier `content/` :

- `home.json` - Contenu de la page d'accueil
- `about.json` - Section "À propos" 
- `products.json` - Section produits
- `contact.json` - Informations de contact

## 🛠️ Développement local

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

Le site sera accessible sur `http://localhost:3000`
Le CMS sera accessible sur `http://localhost:3000/admin`

## 📁 Structure du projet

```
├── public/
│   └── admin/
│       ├── config.yml      # Configuration Netlify CMS
│       └── index.html      # Interface CMS
├── content/                # Fichiers de contenu JSON
│   ├── home.json
│   ├── about.json
│   ├── products.json
│   └── contact.json
├── src/
│   ├── app/
│   │   └── api/content/    # API pour servir le contenu
│   ├── components/         # Composants React
│   ├── hooks/
│   │   └── useContent.ts   # Hook pour charger le contenu
│   └── types/
│       └── content.ts      # Types TypeScript
├── netlify.toml           # Configuration Netlify
└── package.json
```

## 🎨 Personnalisation du CMS

Pour modifier les champs du CMS, éditez le fichier `public/admin/config.yml`.

### Ajouter un nouveau champ

```yaml
- label: "Nouveau champ"
  name: "nouveauChamp"
  widget: "string"
```

### Types de widgets disponibles

- `string` - Texte court
- `text` - Texte long
- `markdown` - Texte avec formatage
- `image` - Upload d'image
- `list` - Liste d'éléments
- `boolean` - Case à cocher
- `datetime` - Date et heure

## 🔧 Fonctionnalités

✅ Interface CMS intuitive
✅ Modification en temps réel
✅ Types TypeScript
✅ Responsive design
✅ Optimisé pour le SEO
✅ Déploiement automatique

## 📞 Support

Pour toute question technique, contactez le développeur.
