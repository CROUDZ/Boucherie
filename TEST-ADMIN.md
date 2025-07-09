# 🧪 Test de l'interface d'administration

## Mode de développement

### Configuration actuelle: `test-repo`
- **Avantage**: Pas d'authentification nécessaire en développement
- **Usage**: Pour tester l'interface et les modifications
- **Limitation**: Les changements ne sont pas sauvegardés

### Étapes pour tester:
1. Assurez-vous que le serveur Next.js fonctionne: `npm run dev`
2. Allez sur: http://localhost:3000/admin
3. Vous devriez voir l'interface CMS directement

### Si ça ne marche pas:
1. Vérifiez la console du navigateur (F12)
2. Assurez-vous qu'il n'y a pas d'erreurs dans le terminal Next.js

## Pour la production

### Quand vous déployez sur Netlify:
1. Changez dans `/public/admin/config.yml`:
   ```yaml
   backend:
     name: git-gateway  # Décommentez cette ligne
     # name: test-repo  # Commentez cette ligne
   ```

2. Configurez Netlify Identity:
   - Settings → Identity → Enable Identity
   - Registration preferences → Invite only
   - Services → Enable Git Gateway

3. Invitez l'admin:
   - Identity → Users → Invite users
   - L'admin recevra un email avec lien d'activation

## Dépannage

### Erreur "Config file could not be loaded"
- Vérifiez que le fichier `/public/admin/config.yml` existe
- Vérifiez la syntaxe YAML (indentation correcte)

### Interface ne se charge pas
- Vérifiez la console navigateur
- Assurez-vous que Netlify CMS se charge: regardez les requêtes réseau

### En production: lien d'invitation ne marche pas
- Vérifiez que Git Gateway est activé
- Vérifiez que l'email d'invitation n'est pas en spam
- Essayez de re-inviter l'utilisateur
