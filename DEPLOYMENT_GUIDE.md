# Guide de Déploiement et Configuration

## 🚀 Déploiement sur Netlify

### 1. Préparation du dépôt

1. **Commitez et pushez le code** :
   ```bash
   git add .
   git commit -m "Ajout du panneau d'administration"
   git push origin main
   ```

### 2. Configuration Netlify

1. **Connectez votre dépôt** :
   - Allez sur [netlify.com](https://netlify.com)
   - Cliquez sur "New site from Git"
   - Sélectionnez votre dépôt

2. **Paramètres de build** :
   - Build command: `npm run build`
   - Publish directory: `out`
   - Node version: `18`

### 3. Activation de Netlify Identity

1. **Dans votre dashboard Netlify** :
   - Allez dans `Site settings > Identity`
   - Cliquez sur `Enable Identity`

2. **Configuration de l'enregistrement** :
   - Dans `Registration preferences`, sélectionnez `Invite only`
   - Cela empêche les inscriptions non autorisées

3. **Activation de Git Gateway** :
   - Dans la section `Services`, trouvez `Git Gateway`
   - Cliquez sur `Enable Git Gateway`
   - Choisissez votre fournisseur Git (GitHub, GitLab, etc.)

### 4. Première connexion admin

1. **Inviter le premier administrateur** :
   - Dans `Identity > Invite users`
   - Entrez votre adresse email
   - Envoyez l'invitation

2. **Accepter l'invitation** :
   - Vérifiez votre email
   - Cliquez sur le lien d'activation
   - Créez votre mot de passe

3. **Test de l'administration** :
   - Allez sur `https://votre-site.netlify.app/admin`
   - Connectez-vous avec vos identifiants
   - Testez l'édition d'un fichier de contenu

## 🔧 Configuration Avancée

### Rôles et Permissions

1. **Créer des rôles** (optionnel) :
   - Dans `Identity > Settings`
   - Ajoutez un rôle `admin`
   - Assignez ce rôle aux utilisateurs autorisés

2. **Middleware de rôle** :
   - Le code vérifie automatiquement le rôle `admin`
   - Modifiez `useAuth.ts` pour personnaliser

### Domaine personnalisé

1. **Configuration DNS** :
   - Ajoutez un enregistrement CNAME pointant vers Netlify
   - Configurez le domaine dans Netlify

2. **SSL/TLS** :
   - Activé automatiquement par Netlify
   - Forcez HTTPS dans les paramètres

### Variables d'environnement

Aucune variable nécessaire ! Tout est géré par Netlify Identity et Git Gateway.

## 🛠️ Développement Local

### Test avec Netlify CLI

1. **Installation** :
   ```bash
   npm install -g netlify-cli
   ```

2. **Authentification** :
   ```bash
   netlify login
   ```

3. **Lien avec le site** :
   ```bash
   netlify link
   ```

4. **Développement local** :
   ```bash
   netlify dev
   ```

### Test sans Netlify CLI

```bash
# Utiliser le script fourni
./dev-admin.sh

# Ou directement
npm run dev
```

**Note** : Sans Netlify CLI, l'authentification ne fonctionnera pas localement.

## 📁 Structure des Fichiers Admin

```
src/
├── app/
│   └── admin/
│       ├── layout.tsx       # Layout de l'admin
│       └── page.tsx         # Page principale
├── components/
│   └── admin/
│       ├── AdminDashboard.tsx    # Tableau de bord
│       ├── ContentEditor.tsx     # Éditeur de contenu
│       ├── ErrorBoundary.tsx     # Gestion d'erreurs
│       └── LoginForm.tsx         # Formulaire de connexion
├── hooks/
│   └── useAuth.ts           # Hook d'authentification
├── lib/
│   ├── git-gateway.ts       # Service Git Gateway
│   └── netlify-identity.ts  # Service Identity
└── types/
    └── admin.ts             # Types TypeScript
```

## 🔒 Sécurité

### Meilleures Pratiques

1. **Authentification** :
   - Utilisez toujours "Invite only"
   - Configurez des mots de passe forts
   - Activez la 2FA si disponible

2. **Autorisation** :
   - Utilisez des rôles pour limiter l'accès
   - Vérifiez les permissions côté client

3. **Git Gateway** :
   - Les commits sont signés par Netlify
   - Historique complet dans Git
   - Possibilité de rollback

### Headers de Sécurité

Configurés automatiquement dans `netlify.toml` :
- X-Frame-Options
- X-XSS-Protection
- X-Content-Type-Options
- Referrer-Policy

## 🐛 Dépannage

### Problèmes Courants

1. **Erreur 404 sur /admin** :
   - Vérifiez le déploiement
   - Contrôlez les redirections dans `netlify.toml`

2. **Authentification échoue** :
   - Vérifiez que Identity est activé
   - Contrôlez la configuration Git Gateway
   - Vérifiez les invitations utilisateur

3. **Sauvegarde échoue** :
   - Vérifiez les permissions Git Gateway
   - Consultez les logs Netlify
   - Vérifiez la structure des fichiers JSON

### Logs et Debugging

1. **Console du navigateur** :
   - Activez les outils de développement
   - Consultez l'onglet Console pour les erreurs

2. **Logs Netlify** :
   - Dashboard Netlify > Functions (si applicable)
   - Vérifiez les logs de déploiement

3. **Git Gateway** :
   - Vérifiez l'historique Git pour les commits
   - Contrôlez les permissions du dépôt

## 📈 Optimisations

### Performance

1. **Images** :
   - Utilisez des formats optimisés (WebP, AVIF)
   - Implémentez le lazy loading
   - Considérez Netlify Large Media pour les gros fichiers

2. **Caching** :
   - Headers de cache configurés automatiquement
   - CDN Netlify pour la distribution globale

### UX/UI

1. **Progressive Web App** :
   - Manifest déjà configuré
   - Service Worker optionnel

2. **Feedback utilisateur** :
   - Messages de confirmation implémentés
   - Indicateurs de chargement

## 🔄 Maintenance

### Mises à jour

1. **Dépendances** :
   ```bash
   npm update
   npm audit fix
   ```

2. **Sauvegardes** :
   - Git fournit l'historique complet
   - Exports réguliers recommandés

### Monitoring

1. **Netlify Analytics** :
   - Surveillez le trafic admin
   - Détectez les tentatives d'accès non autorisées

2. **Alerts** :
   - Configurez des notifications pour les échecs de build
   - Surveillez les erreurs 500/404
