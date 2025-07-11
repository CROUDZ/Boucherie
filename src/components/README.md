# Structure des Composants

Ce projet utilise une organisation modulaire des composants React pour améliorer la maintenabilité et la navigation.

## 🗂️ Structure des Dossiers

```
src/components/
├── admin/              # Composants d'administration
│   ├── AdminApp.tsx
│   ├── AdminControls.tsx
│   ├── AdminDashboard.tsx
│   ├── AdminFloatingButton.tsx
│   ├── AdminMenu.tsx
│   ├── AdminWrapper.tsx
│   ├── BeforeUnloadHandler.tsx
│   ├── ContentEditor.tsx
│   ├── ErrorBoundary.tsx
│   ├── LoginForm.tsx
│   ├── NotificationManager.tsx
│   └── index.ts
│
├── common/             # Composants réutilisables
│   ├── ContentErrorBoundary.tsx
│   ├── CriticalResourcePreloader.tsx
│   ├── OptimizedSuspense.tsx
│   ├── PerformanceOptimized.tsx
│   └── index.ts
│
├── layout/             # Composants de mise en page
│   ├── Footer.tsx
│   ├── Header.tsx
│   ├── PageContent.tsx
│   └── index.ts
│
├── sections/           # Sections de contenu
│   ├── CommitmentsSection.tsx
│   ├── ContactSection.tsx
│   ├── GallerySection.tsx
│   ├── HeroSection.tsx
│   ├── ProductsSection.tsx
│   └── index.ts
│
├── ui/                 # Composants d'interface utilisateur
│   ├── EditableField.tsx
│   ├── EditableImage.tsx
│   ├── ImageEditor.tsx
│   └── index.ts
│
├── utils/              # Composants utilitaires
│   ├── AuthDebug.tsx
│   ├── BuildProgressModal.tsx
│   ├── DebugInfo.tsx
│   └── index.ts
│
└── index.ts            # Export principal
```

## 📋 Description des Dossiers

### 🔧 **admin/**

Contient tous les composants liés à l'interface d'administration et à la gestion de contenu.

### 🔄 **common/**

Composants réutilisables qui peuvent être utilisés dans différentes parties de l'application (gestion d'erreurs, optimisation des performances, etc.).

### 📐 **layout/**

Composants de structure générale de l'application (en-tête, pied de page, contenu principal).

### 📄 **sections/**

Sections spécifiques du contenu de la page (héros, produits, engagements, galerie, contact).

### 🎨 **ui/**

Composants d'interface utilisateur réutilisables (champs éditables, éditeur d'images, etc.).

### 🛠️ **utils/**

Composants utilitaires pour le développement et le debugging.

## 🚀 Utilisation

### Import simple via les fichiers index :

```tsx
// Import depuis un dossier spécifique
import { ContactSection, HeroSection } from "@/components/sections";
import { EditableField, EditableImage } from "@/components/ui";

// Import depuis l'index principal
import { ContactSection, EditableField } from "@/components";
```

### Import direct :

```tsx
import ContactSection from "@/components/sections/ContactSection";
import EditableField from "@/components/ui/EditableField";
```

## 🔄 Avantages de cette Organisation

- **Maintenabilité** : Plus facile de trouver et modifier les composants
- **Réutilisabilité** : Les composants sont logiquement groupés
- **Performance** : Les imports sont optimisés
- **Scalabilité** : Facile d'ajouter de nouveaux composants
- **Collaboration** : Structure claire pour les équipes

## 📝 Conventions de Nommage

- **PascalCase** pour les noms de composants
- **camelCase** pour les dossiers
- **index.ts** dans chaque dossier pour faciliter les imports
- Exports par défaut pour chaque composant
