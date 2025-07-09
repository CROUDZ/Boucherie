# 🥩 Boucherie - Intégration Netlify CMS Complete

## ✅ Ce qui a été créé

### 1. **Structure de contenu dynamique**
```
content/
├── home.json     # Contenu page d'accueil
├── about.json    # Section à propos  
├── products.json # Section produits
└── contact.json  # Informations contact
```

### 2. **Interface d'administration**
```
public/admin/
├── config.yml    # Configuration Netlify CMS
└── index.html    # Interface CMS
```

### 3. **API et hooks**
```
src/
├── app/api/content/[filename]/route.ts  # API pour servir le contenu
├── app/admin/page.tsx                   # Page d'admin Next.js
├── hooks/useContent.ts                  # Hook pour charger le contenu
└── types/content.ts                     # Types TypeScript
```

### 4. **Composants mis à jour**
- ✅ `HeroSection.tsx` - Contenu dynamique depuis `home.json`
- ✅ `CommitmentsSection.tsx` - Contenu depuis `about.json`
- ✅ `ProductsSection.tsx` - Contenu depuis `products.json`
- ✅ `ContactSection.tsx` - Contenu depuis `contact.json`
- ✅ `Footer.tsx` - Correction erreur SSR

## 🚀 Déploiement sur Netlify

### Étapes de déploiement :

1. **Préparer le repository**
```bash
git add .
git commit -m "Ajout Netlify CMS"
git push origin main
```

2. **Déployer sur Netlify**
   - Connectez votre repo GitHub
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node version: `18`

3. **Activer Git Gateway**
   - Netlify Dashboard → Settings → Identity
   - Activer "Identity"
   - Activer "Git Gateway" dans Services
   - Registration: "Invite only"

4. **Inviter des utilisateurs**
   - Identity → Users → "Invite users"
   - Ajouter l'email du client

## 🔧 Configuration

### Fichiers de configuration créés :
- `netlify.toml` - Configuration Netlify + plugin Next.js
- `public/admin/config.yml` - Configuration CMS avec tous les champs
- Types TypeScript complets pour le contenu

### Champs CMS configurés :
- **Page d'accueil** : Titre, sous-titre, description, texte bouton
- **À propos** : Titre, description, liste d'engagements
- **Produits** : Titre, description, liste de produits avec prix
- **Contact** : Adresse, téléphone, email, horaires

## 🎯 URLs importantes

- **Site web** : `https://votre-site.netlify.app`
- **Admin CMS** : `https://votre-site.netlify.app/admin`
- **Local dev** : `http://localhost:3000`
- **Local admin** : `http://localhost:3000/admin`

## 📝 Utilisation

### Pour le client (non-technique) :
1. Aller sur `/admin`
2. Se connecter avec l'email invité
3. Modifier les contenus via l'interface visuelle
4. Publier → le site se met à jour automatiquement

### Pour le développeur :
1. Modifier `public/admin/config.yml` pour ajouter/modifier des champs
2. Ajouter de nouveaux fichiers JSON dans `content/`
3. Créer les types TypeScript correspondants
4. Utiliser le hook `useContent()` dans les composants

## 🔍 Exemple d'usage du hook

```tsx
import { useContent } from '@/hooks/useContent';
import { HomeContent } from '@/types/content';

const MonComposant = () => {
  const { content, loading, error } = useContent<HomeContent>('home.json');
  
  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur</div>;
  
  return <h1>{content.heroTitle}</h1>;
};
```

## 🛠️ Ajouter de nouveaux champs

### 1. Dans `public/admin/config.yml` :
```yaml
- { label: "Nouveau champ", name: "nouveauChamp", widget: "string" }
```

### 2. Dans le fichier JSON :
```json
{
  "nouveauChamp": "Valeur par défaut"
}
```

### 3. Dans les types TypeScript :
```typescript
export interface MonType {
  nouveauChamp: string;
}
```

## ✨ Fonctionnalités

- ✅ Interface CMS intuitive
- ✅ Modification en temps réel
- ✅ Types TypeScript stricts
- ✅ Gestion d'erreurs
- ✅ États de chargement
- ✅ Responsive design
- ✅ Git Gateway configuré
- ✅ Déploiement automatique

## 🆘 Dépannage

### Erreur "window is not defined"
- ✅ **Résolu** : Ajout de vérifications `typeof window !== 'undefined'`

### Page /admin inaccessible
- ✅ **Résolu** : Création de `src/app/admin/page.tsx`

### Erreurs de build
- ✅ **Résolu** : Configuration Next.js adaptée pour Netlify

### CMS ne charge pas
- Vérifier que Git Gateway est activé
- Vérifier les permissions du repository
- Vérifier la configuration dans `config.yml`

---

🎉 **Netlify CMS est maintenant entièrement intégré !**

Le client peut modifier tout le contenu du site via `/admin` sans toucher au code.
