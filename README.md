# 🏠 ImmoPrestige — Frontend

Interface utilisateur statique en HTML/CSS/JavaScript pur.

---

## 🚀 Déploiement sur Render (Static Site)

### 1. Créer le site statique sur Render
1. Aller sur [render.com](https://render.com) → **New Static Site**
2. Connecter votre dépôt GitHub contenant le dossier `frontend/`
3. Paramètres :
   - **Name** : `immo-frontend`
   - **Root Directory** : `frontend`
   - **Build Command** : *(laisser vide)*
   - **Publish Directory** : `.`

### 2. Configurer l'URL du backend
Après déploiement du backend, ouvrir `assets/js/utils.js` et mettre à jour :
```javascript
return 'https://VOTRE-BACKEND.onrender.com/api';
```

### 3. CORS côté backend
Dans les variables d'environnement du backend, mettre à jour :
```
FRONTEND_URL=https://VOTRE-FRONTEND.onrender.com
```

---

## 📁 Structure
```
frontend/
├── index.html                 # Page d'accueil
├── assets/
│   ├── css/
│   │   ├── main.css           # Styles globaux
│   │   ├── home.css           # Styles page d'accueil
│   │   └── pages.css          # Styles pages internes
│   └── js/
│       ├── utils.js           # Client API + Auth + Helpers
│       └── loader.js          # Loader + Menu + Animations
└── pages/
    ├── login.html             # Connexion
    ├── register.html          # Inscription
    ├── forgot-password.html   # Mot de passe oublié
    ├── biens.html             # Tous les biens
    ├── location.html          # Biens en location
    ├── vente.html             # Biens en vente
    ├── properties.html        # Recherche avancée
    ├── property-detail.html   # Fiche bien
    ├── contact.html           # Contact
    ├── dashboard.html         # Espace utilisateur
    ├── profile.html           # Mon profil
    ├── my-applications.html   # Mes candidatures
    ├── my-reservations.html   # Mes réservations
    ├── messages.html          # Messagerie
    ├── favorites.html         # Mes favoris
    ├── my-ribs.html           # Mes RIBs reçus
    ├── my-documents.html      # Mes documents
    ├── publish-property.html  # Publier un bien
    ├── reservation.html       # Réserver un bien
    ├── admin/
    │   ├── dashboard.html     # Dashboard admin
    │   └── validate-properties.html
    └── legal/                 # CGU, Mentions légales…
```

---

## 🔌 Connexion à l'API

Le fichier `assets/js/utils.js` contient le client API complet :
- **`API`** — toutes les méthodes (properties, applications, reservations, messages…)
- **`Auth`** — gestion session JWT (login, logout, requireAuth, isAdmin)
- **`Utils`** — formatage prix, dates, génération de cards, squelettes, modales

---

## 🔐 Accès admin
Connexion avec un compte `role: admin` ou `role: manager` pour accéder à `/pages/admin/`.
