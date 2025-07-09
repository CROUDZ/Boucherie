# 🔧 Scripts de Build - Boucherie

## 📋 Deux modes de build disponibles

### 🔹 **`npm run build:admin`** - Version complète avec interface d'administration
```bash
npm run build:admin
```
**Utilisation :** Pour le développeur ou déploiement avec CMS
**Contient :**
- ✅ Toutes les pages du site
- ✅ Interface d'administration `/admin`
- ✅ Configuration Netlify CMS
- ✅ API routes pour le contenu

---

### 🔹 **`npm run build`** - Version client sans administration
```bash
npm run build
```
**Utilisation :** Pour le client final ou déploiement sans CMS
**Contient :**
- ✅ Toutes les pages du site
- ❌ **PAS** d'interface d'administration
- ❌ **PAS** de configuration CMS
- ✅ API routes pour le contenu (garde les textes modifiés)

## 🎯 Workflow recommandé

### **Pour le développeur :**
1. Développement avec `npm run dev`
2. Build complet avec `npm run build:admin`
3. Déploiement sur Netlify avec interface CMS

### **Pour le client :**
1. Reçoit le projet avec les textes modifiés
2. Build avec `npm run build` 
3. Déploiement sans interface d'administration

## 🔄 Comment ça fonctionne

### Script `npm run build` (sans admin)
```bash
# 1. Sauvegarde temporaire des fichiers admin
node scripts/admin-manager.js backup

# 2. Supprime les fichiers admin
node scripts/admin-manager.js remove

# 3. Build le site sans les fichiers admin
next build

# 4. Restaure les fichiers admin (pour ne pas perdre le code)
node scripts/admin-manager.js restore
```

### Fichiers concernés
```
📁 Supprimés temporairement lors du build client :
├── src/app/admin/          # Page admin Next.js
└── public/admin/           # Interface Netlify CMS
    ├── config.yml
    └── index.html
```

## 📂 Structure finale

### **Build admin** (`.next` contient tout)
```
.next/
├── pages admin             ✅
├── pages site              ✅  
├── API routes              ✅
└── fichiers statiques      ✅
```

### **Build client** (`.next` sans admin)
```
.next/
├── pages admin             ❌
├── pages site              ✅
├── API routes              ✅
└── fichiers statiques      ✅
```

## 🚀 Cas d'usage

### **Scénario 1 : Livraison avec CMS**
```bash
# Le client peut modifier les textes
npm run build:admin
# Déployer sur Netlify avec Git Gateway
```

### **Scénario 2 : Livraison sans CMS**
```bash
# Le client reçoit un site "figé" avec les textes choisis
npm run build
# Déployer n'importe où (Vercel, serveur statique, etc.)
```

### **Scénario 3 : Développement**
```bash
# Développement avec accès admin
npm run dev
# L'admin est accessible sur /admin
```

## ⚠️ Notes importantes

### **Pour le développeur :**
- Utilisez toujours `build:admin` pour vos déploiements
- Les fichiers admin sont automatiquement restaurés après `build`
- Le contenu modifié via CMS reste dans les fichiers JSON

### **Pour le client :**
- Utilisez `build` pour un site sans interface d'administration
- Les textes restent modifiables dans les fichiers JSON
- Plus simple à déployer (pas besoin de Netlify spécifiquement)

## 🔍 Vérification

### **Vérifier qu'un build contient l'admin :**
```bash
# Après build:admin
ls .next/server/app/admin/   # Doit exister

# Après build
ls .next/server/app/admin/   # Ne doit PAS exister
```

---

## 💡 Résumé

- **`build:admin`** = Version développeur avec CMS
- **`build`** = Version client sans CMS
- Les deux gardent le contenu modifié
- Les fichiers sources ne sont jamais perdus
