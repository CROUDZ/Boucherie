# 🎯 GUIDE LIVRAISON CLIENT - Scripts de Build

## ✅ **Configuration terminée !**

Vous avez maintenant **2 scripts de build** distincts dans votre `package.json` :

### 🔹 **`npm run build:admin`** - Build avec interface CMS
```bash
npm run build:admin
```
- ✅ **Pour vous** (développeur)
- ✅ Contient l'interface `/admin` 
- ✅ Le client peut modifier les textes
- ✅ À utiliser pour le déploiement initial

### 🔹 **`npm run build`** - Build sans interface CMS  
```bash
npm run build
```
- ✅ **Pour le client final**
- ❌ **Pas d'interface** `/admin`
- ✅ Garde tous les textes modifiés
- ✅ Site "propre" à livrer

---

## 🚀 **Workflow complet**

### **Étape 1 : Vous (développeur)**
```bash
# 1. Développement
npm run dev

# 2. Deploy initial avec CMS
npm run build:admin
# → Déployer sur Netlify avec Git Gateway

# 3. Le client modifie les textes via /admin
```

### **Étape 2 : Livraison au client**
```bash
# 1. Récupérer les modifications du client
git pull origin main

# 2. Build sans admin
npm run build

# 3. Livrer le dossier .next au client
# → Le client peut déployer n'importe où
```

---

## 📂 **Ce qui change**

### **Avant (avec admin)**
```
Site déployé :
├── /                    ✅ Site vitrine
├── /admin               ✅ Interface CMS
└── /api/content/        ✅ API contenu
```

### **Après (sans admin)**  
```
Site déployé :
├── /                    ✅ Site vitrine  
├── /admin               ❌ Supprimé
└── /api/content/        ✅ API contenu (garde les textes)
```

---

## 🎁 **Avantages pour le client**

### ✅ **Sécurité**
- Pas d'interface d'administration accessible
- Pas de risque de modification accidentelle

### ✅ **Performance**  
- Build plus léger (moins de code)
- Pas de dépendances CMS

### ✅ **Flexibilité**
- Peut déployer sur n'importe quelle plateforme
- Pas obligé d'utiliser Netlify

### ✅ **Maintenance**
- Site "figé" avec le contenu choisi
- Aucun risque de casse

---

## 📋 **Instructions pour le client**

### **Réception du projet :**
```bash
# 1. Installer les dépendances
npm install

# 2. Build le site (sans admin)
npm run build

# 3. Démarrer (si besoin de tester)
npm start

# 4. Le site est dans le dossier .next/
# → Prêt à déployer
```

### **Modification future des textes :**
Le client a **3 options** :

1. **Modifier directement les JSON** dans `content/`
2. **Vous demander les modifications** 
3. **Garder le contenu tel quel**

---

## 🔧 **Comment ça marche techniquement**

Le script `npm run build` fait ceci :
```bash
1. 📁 Sauvegarde src/app/admin + public/admin
2. 🗑️ Supprime temporairement ces dossiers  
3. 🏗️ Build Next.js (qui ne voit plus l'admin)
4. 📁 Restaure les dossiers (pour garder le code)
```

**Résultat :** Le build `.next/` ne contient pas l'admin, mais votre code source est intact !

---

## 💡 **Cas d'usage réels**

### **Scénario A : Client autonome**
- Vous deployez avec `build:admin`
- Client modifie via `/admin`  
- Quand satisfait → vous faites `build` et livrez

### **Scénario B : Client technique**
- Vous livrez directement avec `build`
- Client modifie les JSON manuellement
- Client redéploie avec `build`

### **Scénario C : Maintenance continue**
- Vous gardez l'accès admin
- Modifications ponctuelles via CMS
- Livraisons périodiques avec `build`

---

🎉 **Le client reçoit un site propre, sans interface d'admin, mais avec tout le contenu personnalisé !**
