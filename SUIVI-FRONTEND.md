# Suivi Frontend — FasoJobs MVP

> Fichier de suivi de l'intégration **frontend uniquement** du MVP FasoJobs.
> Toute modification (même mineure) est consignée dans le **Journal** en bas.
>
> **Stack :** Next.js 15 (App Router) · React 19 · Tailwind CSS · shadcn/ui
> **Démarré le :** 2026-06-05

---

## 🚫 Contraintes absolues

- **NE PAS TOUCHER au backend.** Zones interdites :
  - `app/api/**` · `lib/db/**` · `lib/auth/**` · `lib/validations/**` · `prisma/**` · `middleware.ts`
- Le frontend **consomme** les fonctions/API exposées par le backend, sans les modifier.
- Design **mobile-first**, couleurs **vert + blanc + jaune/doré**, police **Inter/Poppins**, Lighthouse mobile **> 85**.

---

## ✅ Décisions validées (avec l'équipe)

| Sujet | Décision |
|-------|----------|
| **Auth UI** | Construire **les deux** : formulaires email + mot de passe **ET** bouton Google / lien magique. |
| **Espace candidat** | Sous **`/dashboard`** (conforme au MVP). |
| **Nettoyage** | Supprimer la **taxonomie `/jobs/*`** + **pages marketing** (faq, pricing, changelog, job-alerts). |
| **Pages légales** | **Conservées** (`/privacy`, `/terms`). |
| **Flux SEO** | **Conservés** (sitemap, robots, RSS/Atom/JSON). |

---

## 🔎 Audit backend & points à signaler

> Section informative pour le **frontend** et à **relayer à l'équipe backend**.
> Le front ne modifie pas le backend ; il documente ici ce dont il a besoin.

### A. État du backend (au 2026-06-05)

**✅ Fonctionnel**
- Schéma Prisma complet (15 modèles, tous les enums) + 1 migration `init`.
- Auth NextAuth v5 *passwordless* : Google OAuth + lien magique (Resend), JWT, rôles ADMIN/EMPLOYER/CANDIDATE.
- API REST `/api/v1` :
  - `GET/POST /api/v1/jobs` (liste paginée + création)
  - `GET/PUT/DELETE /api/v1/jobs/[id]` (détail + incrément `viewCount` + édition + archivage/suppression)
  - `POST /api/v1/jobs/[id]/apply` (candidature CANDIDATE)
  - `POST /api/v1/alerts` (alertes email)
  - `POST /api/subscribe` (newsletter)
- Validation Zod, RBAC, rate-limiting, helpers de réponse normalisés.
- Server actions candidat : `withdrawApplication`, `unsaveJob`.

**❌ Non implémenté côté backend** (modèle Prisma présent mais aucun code)
- **Upload fichiers** (Cloudinary) — modèle `Document` existe, **aucune route**.
- **IA / génération CV** — modèle `AiGeneration` existe, **aucune route `/api/ai/*`**.
- **Paiements** (Stripe) — modèle `Payment` existe, **aucun code** (hors scope MVP front).

### B. 🔴 Points BLOQUANTS pour le frontend (UI prête, endpoint manquant)

| # | Besoin front | Manque backend | Pages impactées |
|---|--------------|----------------|-----------------|
| 1 | Auth email + mot de passe | Pas de champ `password` au schéma, pas de provider Credentials, pas de flux reset | `/connexion`, `/inscription`, `/mot-de-passe-oublie` |
| 2 | Espace candidat sous `/dashboard` | `middleware.ts` envoie les CANDIDATS vers `/profile` et réserve `/dashboard` aux EMPLOYER/ADMIN → à inverser pour CANDIDATE | `/dashboard/*` |
| 3 | Upload CV PDF + lettre de motivation | Pas de route d'upload (Cloudinary) | `/postuler/[id]`, `/dashboard/profil`, `/candidature-spontanee` |
| 4 | Génération CV par IA | Pas de route IA | `/cv-ia` |
| 5 | Candidature spontanée (sans offre) | `Application` exige un `jobId` → pas de modèle/route pour un dépôt libre | `/candidature-spontanee` |
| 6 | Back-office : changer le statut d'une candidature | Pas d'endpoint `PATCH /applications/[id]` (statut) | `/admin/candidatures` |
| 7 | Back-office : lister candidatures par offre / lister candidats | Pas d'endpoint de listing applications/candidats côté API | `/admin/candidatures`, `/admin/candidats` |

### C. 🟠 Incohérences / risques à signaler (non bloquants)

- **Double source de données** : les pages publiques utilisent encore **Airtable** (`lib/db/airtable`) alors que l'API et le dashboard utilisent **Prisma**. Risque de divergence ; à terme tout passer sur Prisma.
- **Emails** : le code utilise **Encharge** (`lib/email/providers/encharge.ts`) alors que la cible annoncée est **Resend**.
- **Rate-limiting en mémoire** (`lib/rate-limit.ts`) : non distribué → inefficace en serverless/multi-instance (prévu : Upstash Redis).
- **`viewCount`** incrémenté à **chaque GET** d'une offre, sans anti-rebond (chaque rafraîchissement compte une vue).
- **Messages d'erreur API en anglais** pour un produit francophone (« Job not found », etc.).
- **Sentry** non intégré (variables d'env présentes, pas de code).
- **Bookmark / offres sauvegardées** : présent dans le backend (`SavedJob`, page `/profile/saved-jobs`) mais **absent du MVP FasoJobs** → feature à ne pas porter dans le nouveau front (à confirmer).

### D. Mapping statuts candidature (MVP ↔ enum Prisma)

Le MVP affiche : *en attente / vue / retenue / refusée*. Enum backend `ApplicationStatus` : `PENDING, REVIEWING, INTERVIEW, OFFER, REJECTED, WITHDRAWN`.
Mapping proposé (à valider backend) : en attente=`PENDING` · vue=`REVIEWING` · retenue=`OFFER` · refusée=`REJECTED`.

---

## 🗺️ Inventaire des routes

### À CONSERVER (restyler FasoJobs)
- `/` (accueil) · `/about` → **renommer** `/a-propos` · `/contact`
- `/privacy` · `/terms`
- `/jobs/[slug]` → **déplacer** vers `/offres/[slug]`
- Flux : `sitemap.ts`, `robots.ts`, `feed.xml`, `atom.xml`, `feed.json`
- `not-found.tsx` (404)

### 🗑️ SUPPRIMÉ (Phase 0 — fait)
- Taxonomie : `app/jobs/{type,types,level,levels,language,languages,location,locations}`
- Marketing : `app/faq`, `app/pricing`, `app/changelog`, `app/job-alerts`

### 🔁 À RESTRUCTURER
- `/` → devient **landing** (hero, offres récentes, stats, présentation agence)
- Liste complète des offres → **déplacer** de `/` vers `/offres`
- `/offres` (actuel : simple redirection) → devient la **vraie liste paginée**
- `/jobs/[slug]` → `/offres/[slug]`
- `app/jobs/page.tsx` (hub taxonomie) → **à supprimer** une fois `/offres` en place
- `/profile/*` (candidat actuel) → migrer vers `/dashboard/*`
- `/auth/login` → `/connexion` (+ `/inscription`, `/mot-de-passe-oublie`)
- **Nav + Footer** : remplacer entièrement les liens Bordful par les liens FasoJobs

### 🆕 À CRÉER
**Public :** `/offres` · `/offres/[slug]` · `/postuler/[id]` · `/candidature-spontanee` · `/cv-ia`
**Auth :** `/inscription` · `/connexion` · `/mot-de-passe-oublie`
**Candidat :** `/dashboard` · `/dashboard/candidatures` · `/dashboard/profil`
**Admin :** `/admin` · `/admin/offres` · `/admin/offres/nouvelle` · `/admin/candidatures` · `/admin/candidats`

---

## 📋 Plan d'implémentation (phasé)

### Phase 0 — Nettoyage ✅ (fait)
- [x] Supprimer taxonomie `/jobs/*` + pages marketing
- [x] Nettoyer `lib/config/routes.ts`
- [x] Nettoyer `app/sitemap.ts`
- [ ] Supprimer composants orphelins (`faq-content.tsx`, `JobAlertsForm.tsx`, `post-job-banner.tsx`, `sort-order-select.tsx` si inutilisés) — *à vérifier après restructuration*

### Phase 1 — Fondations design (branding FasoJobs)
- [ ] Tokens couleurs (vert/blanc/doré) dans `tailwind.config.ts` + `globals.css`
- [ ] Police Inter/Poppins
- [ ] Refonte **Nav/Header** (logo, liens FasoJobs, bouton Connexion) — mobile-first
- [ ] Refonte **Footer** FasoJobs
- [ ] Composant **404** stylé
- [ ] Skeletons / Loaders réutilisables
- [ ] Vérifier Toasts (déjà présents : `toast.tsx`, `toaster.tsx`)

### Phase 2 — Pages publiques
- [ ] `/offres` — liste paginée + barre recherche + filtres (secteur, ville, type contrat)
- [ ] `/offres/[slug]` — détail + bouton **Postuler** + partage WhatsApp/réseaux
- [ ] `/` — landing (hero, offres récentes, stats, présentation agence)
- [ ] `/a-propos` (renommer `/about`)
- [ ] `/contact` (restyle)
- [ ] `/postuler/[id]` — formulaire candidature (upload CV PDF + LM)
- [ ] `/candidature-spontanee` — dépôt CV sans offre
- [ ] `/cv-ia` — UI outil IA (formulaire + résultat)

### Phase 3 — Authentification (UI)
- [ ] `/connexion` (email+mdp + Google + lien magique)
- [ ] `/inscription`
- [ ] `/mot-de-passe-oublie`

### Phase 4 — Espace candidat
- [ ] `/dashboard` — résumé candidatures + notifications
- [ ] `/dashboard/candidatures` — liste + badges statut
- [ ] `/dashboard/profil` — édition profil + upload CV

### Phase 5 — Back-office admin
- [ ] `/admin` — dashboard stats
- [ ] `/admin/offres` — tableau + actions (modifier/archiver/supprimer)
- [ ] `/admin/offres/nouvelle` — formulaire création d'offre
- [ ] `/admin/candidatures` — liste par offre + changement statut
- [ ] `/admin/candidats` — liste candidats + accès profil

### Phase 6 — Composants transversaux & qualité
- [ ] Card offre (restyle `JobCard`)
- [ ] Badge statut candidature (nouveau)
- [ ] Bouton partage WhatsApp / réseaux
- [ ] Pagination (réutiliser `pagination-control`)
- [ ] Audit mobile-first + Lighthouse > 85 (images compressées, lazy loading)
- [ ] Remplacer images stock par placeholders adaptés

---

## 📝 Journal des modifications

### 2026-06-05 — Phase 0 (Nettoyage)
- **Supprimé** les dossiers de routes taxonomie :
  `app/jobs/type`, `app/jobs/types`, `app/jobs/level`, `app/jobs/levels`,
  `app/jobs/language`, `app/jobs/languages`, `app/jobs/location`, `app/jobs/locations`
- **Supprimé** les pages marketing : `app/faq`, `app/pricing`, `app/changelog`, `app/job-alerts`
- **Modifié** `lib/config/routes.ts` : retrait des routes supprimées, libellés passés en français, conservé `/`, `/jobs`, `/jobs/[slug]`, `/about`, `/contact`.
- **Modifié** `app/sitemap.ts` : retrait des entrées `/changelog`, `/faq`, `/cookies` (inexistante) ; ajout `/contact` ; retrait de la génération des routes catégories (type/level/location).
- **Créé** ce fichier de suivi `SUIVI-FRONTEND.md`.

> ⚠️ Résiduel connu : la **Nav** et le **Footer** (config-driven via `config/config.example.ts`)
> peuvent encore afficher des liens vers les pages supprimées (FAQ, Pricing, Job Alerts).
> Ces liens seront éliminés lors de la **refonte Nav/Footer (Phase 1)**.

### 2026-06-05 — Audit complet + section backend
- **Re-audit complet** du projet après nettoyage Phase 0 (14 pages, 6 routes API, 48 composants, 45 fichiers `lib`).
- **Ajouté** la section « 🔎 Audit backend & points à signaler » (état backend, 7 points bloquants pour le front, incohérences/risques, mapping des statuts de candidature) — remplace l'ancienne section « Dépendances backend ».
