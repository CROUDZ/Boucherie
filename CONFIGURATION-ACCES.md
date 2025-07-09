# 🔧 Configuration des accès Netlify CMS

## 📋 Checklist de configuration

### Étape 1: Déploiement
- [ ] Site déployé sur Netlify
- [ ] Build réussi
- [ ] Site accessible

### Étape 2: Activation Identity
1. Dashboard Netlify → **Settings** → **Identity**
2. Cliquer **"Enable Identity"**
3. **Registration preferences** → **"Invite only"**
4. **Services** → **"Enable Git Gateway"**

### Étape 3: Configuration avancée (optionnel)

#### OAuth avec GitHub/Google
```
Settings → Identity → External providers
- Ajouter GitHub ou Google
- Permet connexion sans mot de passe
```

#### Personnalisation emails
```
Settings → Identity → Emails
- Personnaliser les emails d'invitation
- Modifier les templates
```

### Étape 4: Gestion des utilisateurs

#### Inviter un utilisateur
```bash
# Via interface Netlify
Identity → Users → "Invite users"
- Email: client@exemple.com
- Rôle: User (par défaut)
```

#### Supprimer un utilisateur
```bash
Identity → Users → [Utilisateur] → "Delete user"
```

#### Changer le rôle
```bash
# Les rôles disponibles :
- User : Peut modifier le contenu
- Admin : Peut gérer les utilisateurs (si configuré)
```

## 🔐 Niveaux de sécurité

### Niveau 1: Basique (Invite only)
```yaml
# Dans config.yml
backend:
  name: git-gateway
  branch: main
```

### Niveau 2: Editorial Workflow
```yaml
# Nécessite validation pour publier
publish_mode: editorial_workflow
```

### Niveau 3: Rôles personnalisés
```yaml
# Dans config.yml - Configuration avancée
collections:
  - name: "pages"
    label: "Pages"
    editor:
      preview: false # Désactive la prévisualisation
    fields:
      # Vos champs...
```

## 👥 Exemples de configuration utilisateurs

### Pour une boucherie familiale
```
Utilisateurs recommandés:
- Propriétaire: admin@boucherie.fr (Admin)
- Employé: equipe@boucherie.fr (User)
- Maximum: 2-3 utilisateurs
```

### Permissions par section
```yaml
# Configuration avancée - si besoin de restrictions
collections:
  - name: "home"
    label: "Page d'accueil"
    # Accessible à tous les utilisateurs connectés
    
  - name: "contact" 
    label: "Contact"
    # Seul le propriétaire peut modifier
```

## 🚨 Sécurité - Points d'attention

### ✅ Recommandations
- Utilisez "Invite only"
- Limitez le nombre d'utilisateurs
- Utilisez des mots de passe forts
- Activez l'authentification 2FA si disponible

### ❌ À éviter
- Mode "Open registration"
- Partage des comptes
- Mots de passe faibles
- Trop d'administrateurs

## 📞 Contacts d'urgence

En cas de problème d'accès :
1. **Développeur** : [votre-email]
2. **Support Netlify** : support@netlify.com
3. **Documentation** : https://docs.netlify.com/visitor-access/identity/

---

## 🎯 Résumé pour le client

**Pour donner accès à quelqu'un :**
1. Allez sur votre dashboard Netlify
2. Identity → Users → "Invite users"  
3. Entrez l'email de la personne
4. Elle recevra un email avec les instructions

**Pour retirer l'accès :**
1. Identity → Users
2. Trouvez l'utilisateur
3. "Delete user"
