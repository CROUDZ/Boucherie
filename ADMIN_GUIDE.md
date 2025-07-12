# Guide d'utilisation du mode admin

## Configuration

### Variables d'environnement

Créez un fichier `.env.local` avec les variables suivantes :

```bash
# Mode admin (true pour activer l'interface d'administration)
NEXT_PUBLIC_ADMIN_MODE=true

# Mode statique (true pour désactiver toutes les fonctionnalités admin)
NEXT_PUBLIC_STATIC_MODE=false

# Mot de passe administrateur (à changer en production)
ADMIN_PASSWORD=your_secure_password_here

# Version de l'application
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### Démarrage en mode admin

#### Développement
```bash
npm run dev:admin
```
En mode développement, l'authentification est automatique.

#### Production simulée
```bash
npm run dev:admin-prod
```
En mode production, vous devez entrer le mot de passe configuré dans `ADMIN_PASSWORD`.

## Utilisation

### Authentification

1. **En développement** : Connexion automatique
2. **En production** : 
   - Cliquer sur le bouton "Admin" en haut à droite
   - Entrer le mot de passe administrateur
   - Cliquer sur "Se connecter"

### Édition de contenu

Une fois authentifié, vous pouvez :
- **Éditer les textes** : Cliquer directement sur les textes pour les modifier
- **Éditer les images** : Cliquer sur les images pour les remplacer
- **Sauvegarder** : Les modifications sont automatiquement sauvegardées
- **Build statique** : Générer une version statique du site avec les modifications

### Indicateur admin

L'indicateur en haut à droite vous montre :
- ✅ **Vert** : Mode édition actif (authentifié + développement)
- 🟡 **Jaune** : Mode admin (authentifié mais pas d'édition)
- État de l'authentification
- Actions disponibles (connexion/déconnexion)

## Sécurité

- Changez le mot de passe `ADMIN_PASSWORD` en production
- N'exposez jamais les variables d'environnement
- Le token d'authentification est stocké localement
- La déconnexion supprime automatiquement le token

## Déploiement

### Vercel
1. Configurez les variables d'environnement dans Vercel
2. Définissez `ADMIN_PASSWORD` comme variable secrète
3. Déployez avec `npm run build:vercel`

### Mode statique
```bash
npm run build:static
```
Génère une version statique sans fonctionnalités admin.
