# Guide de Configuration Netlify Identity

## Problèmes rencontrés et solutions

### 1. Erreur "Failed to load settings from /.netlify/identity"

**Cause :** Netlify Identity n'est pas configuré ou n'est pas activé sur le site.

**Solutions :**

1. **Sur Netlify Dashboard :**
   - Aller dans Site Settings > Identity
   - Cliquer sur "Enable Identity"
   - Configurer les paramètres d'inscription (Invite only ou Open)

2. **Configuration Git Gateway :**
   - Dans Site Settings > Identity > Services
   - Activer "Git Gateway"
   - Cela permet à Netlify CMS de modifier les fichiers du repository

### 2. Problème avec les icônes du manifest

**Solution appliquée :**
- Création d'icônes 192x192 et 512x512 avec les bonnes dimensions
- Mise à jour du manifest.ts pour utiliser les bonnes propriétés

### 3. Avertissement police preload

**Solution appliquée :**
- Suppression du preload de la police inter-var.woff2 qui était vide
- Utilisation de dns-prefetch à la place pour les domaines de polices

## Configuration pour le développement local

### Utilisation de Netlify CLI

```bash
# Installer Netlify CLI globalement
npm install -g netlify-cli

# Se connecter à Netlify
netlify login

# Lier le projet à un site Netlify
netlify link

# Démarrer le serveur de développement
netlify dev
```

### Scripts disponibles

1. **test-admin.sh :** Script pour tester l'admin en local avec Netlify CLI
2. **build-production.sh :** Script de build pour la production
3. **debug.html :** Page de debug pour vérifier la configuration Netlify Identity

## Configuration de production

### 1. Déploiement sur Netlify

1. Connecter le repository GitHub à Netlify
2. Configurer les variables d'environnement si nécessaire
3. Le build se fera automatiquement avec les paramètres du netlify.toml

### 2. Configuration Identity

Dans le dashboard Netlify :
1. **Identity > Settings :**
   - Registration preferences: "Invite only" (recommandé)
   - External providers: Configurer si désiré (Google, GitHub, etc.)

2. **Identity > Services :**
   - Activer "Git Gateway"

3. **Identity > Users :**
   - Inviter le premier utilisateur admin

### 3. Test de l'administration

1. Aller sur `https://votre-site.netlify.app/admin/`
2. Se connecter avec l'utilisateur invité
3. Tester la modification de contenu

## Fichiers de configuration

### netlify.toml
- Configuration de build
- Redirections pour SPA et Identity
- Headers de sécurité

### public/admin/config.yml
- Configuration de Netlify CMS
- Définition des collections de contenu
- Configuration des champs éditables

### public/admin/index.html
- Interface Netlify CMS
- Chargement du widget Identity
- Configuration du thème

## Dépannage

### Problèmes courants

1. **"Identity not found" :**
   - Vérifier que Identity est activé sur Netlify
   - Vérifier l'URL du site dans config.yml

2. **"Unable to access Git Gateway" :**
   - Activer Git Gateway dans les services Identity
   - Vérifier les permissions du repository

3. **Page admin ne charge pas :**
   - Vérifier les redirections dans netlify.toml
   - Tester avec /admin/debug.html pour diagnostiquer

### Pages utiles

- **Admin :** `/admin/` - Interface Netlify CMS
- **Debug :** `/admin/debug.html` - Page de diagnostic
- **Next.js Admin :** `/admin` - Redirection vers CMS (optionnel)

## Support

Pour plus d'informations :
- [Documentation Netlify CMS](https://www.netlifycms.org/docs/)
- [Documentation Netlify Identity](https://docs.netlify.com/visitor-access/identity/)
- [Documentation Git Gateway](https://docs.netlify.com/visitor-access/git-gateway/)
