# Configuration du Panneau d'Administration

Ce projet inclut un panneau d'administration frontend utilisant Netlify Identity et Git Gateway pour permettre la modification du contenu sans backend.

## Configuration Netlify

### 1. Activation de Netlify Identity

1. Dans votre dashboard Netlify, allez dans **Site settings > Identity**
2. Cliquez sur **Enable Identity**
3. Dans **Registration preferences**, choisissez **Invite only** (recommandé pour la sécurité)
4. Dans **Git Gateway**, cliquez sur **Enable Git Gateway**

### 2. Configuration des rôles (optionnel)

1. Dans **Identity > Settings**, vous pouvez configurer des rôles
2. Créez un rôle `admin` si vous voulez restreindre l'accès
3. Assignez ce rôle aux utilisateurs autorisés

### 3. Variables d'environnement

Aucune variable d'environnement n'est nécessaire côté application. Tout est géré par Netlify.

## Utilisation

### Accès à l'administration

1. Allez sur `https://votre-site.netlify.app/admin`
2. Cliquez sur "Se connecter avec Netlify Identity"
3. Si c'est votre première connexion, vous devrez créer un compte ou être invité

### Première configuration

1. **Inviter le premier admin** :
   - Dans Netlify Dashboard > Identity > Invite users
   - Entrez votre email
   - Vous recevrez un email d'invitation

2. **Accepter l'invitation** :
   - Cliquez sur le lien dans l'email
   - Créez votre mot de passe
   - Vous êtes maintenant connecté

### Édition du contenu

1. Une fois connecté, vous verrez la liste des fichiers de contenu
2. Cliquez sur un fichier pour l'éditer
3. Modifiez les champs nécessaires
4. Cliquez sur "Enregistrer" pour sauvegarder

## Structure des fichiers de contenu

Les fichiers JSON dans `/content/` sont automatiquement détectés :

- `home.json` - Contenu de la page d'accueil
- `about.json` - Contenu de la page à propos
- `products.json` - Contenu de la page produits
- `contact.json` - Contenu de la page contact

## Sécurité

- **Authentification** : Seuls les utilisateurs invités peuvent accéder
- **Autorisation** : Possibilité d'utiliser des rôles Netlify
- **Git Gateway** : Les modifications sont commitées de manière sécurisée
- **HTTPS** : Toutes les communications sont chiffrées

## Fonctionnalités

- ✅ Authentification via Netlify Identity
- ✅ Édition de texte en temps réel
- ✅ Upload d'images avec preview
- ✅ Sauvegarde automatique dans Git
- ✅ Interface responsive
- ✅ Messages de confirmation
- ✅ Gestion des erreurs

## Dépannage

### Problème de connexion
- Vérifiez que Identity est activé dans Netlify
- Vérifiez que Git Gateway est activé
- Consultez les logs dans Netlify Dashboard

### Problème de sauvegarde
- Vérifiez les permissions Git Gateway
- Assurez-vous que le token d'authentification est valide
- Consultez la console du navigateur pour les erreurs

### Accès refusé
- Vérifiez que votre compte a le bon rôle (si configuré)
- Essayez de vous déconnecter et reconnecter

## Développement local

Pour tester localement avec Netlify Identity :

```bash
# Installer Netlify CLI
npm install -g netlify-cli

# Lancer le serveur local avec Netlify
netlify dev
```

## Extension

Pour ajouter de nouveaux champs éditables :

1. Ajoutez le champ dans le fichier JSON correspondant
2. Le système détectera automatiquement le type de champ
3. Redémarrez l'application si nécessaire

Types de champs supportés :
- **text** : pour les textes courts
- **textarea** : pour les textes longs (>100 caractères)
- **image** : pour les URLs d'images ou uploads
