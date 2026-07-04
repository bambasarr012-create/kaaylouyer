# KaayLouyer — Squelette du projet

Ceci est le vrai point de départ technique pour KaayLouyer : Next.js + Supabase,
déployable sur ton propre nom de domaine. C'est un début fonctionnel — recherche,
détail d'annonce, dépôt d'annonce — à continuer d'améliorer avec Claude Code,
comme prévu pour Wanteer.

## Étape 1 — Créer le projet Supabase (gratuit)

1. Va sur https://supabase.com et crée un compte.
2. Crée un nouveau projet (choisis une région proche, ex. Europe).
3. Une fois le projet créé, va dans **SQL Editor** > **New query**.
4. Colle le contenu du fichier `supabase/schema.sql` et clique sur **Run**.
   → Ça crée la table `listings` avec les bonnes règles de sécurité.
5. Va dans **Project Settings > API** : note ton **Project URL** et ta clé **anon public**.

## Étape 2 — Configurer le projet en local

```bash
npm install
cp .env.local.example .env.local
```

Ouvre `.env.local` et remplace les deux valeurs par celles récupérées à l'étape 1.

```bash
npm run dev
```

Le site tourne alors sur http://localhost:3000 — teste la recherche et le dépôt
d'annonce, les données arrivent en direct dans ta base Supabase (visible dans
**Table Editor** sur supabase.com).

## Étape 3 — Vérifier une annonce via l'espace admin

Va sur `/admin` (ex. http://localhost:3000/admin), connecte-toi avec le mot de
passe défini dans `ADMIN_PASSWORD`. Tu y verras deux listes : les annonces en
attente et les annonces déjà vérifiées, avec un bouton pour basculer le statut
ou supprimer une annonce (spam, doublon, bien déjà loué…).

Pour que ça fonctionne, il te faut deux valeurs supplémentaires dans `.env.local` :

- `SUPABASE_SERVICE_ROLE_KEY` — trouvable dans **Supabase > Project Settings > API**
  (section "service_role", clé secrète). Cette clé a tous les droits sur la base
  et ne doit **jamais** être rendue publique — elle n'est utilisée que côté
  serveur (dans `app/api/admin/*`), jamais envoyée au navigateur.
- `ADMIN_PASSWORD` — un mot de passe de ton choix pour protéger `/admin`.

⚠️ **Limite connue** : ce système de mot de passe unique est volontairement
simple pour démarrer seul. Il n'y a pas de comptes séparés ni d'historique de
qui a vérifié quoi. Quand tu auras une équipe (ton commercial terrain à Dakar
par exemple), il faudra passer à un vrai système de comptes (Supabase Auth) —
à prévoir dans une prochaine itération.

## Étape 4 — Mettre en ligne sur ton propre domaine

1. Pousse ce projet sur un dépôt GitHub (privé si tu préfères).
2. Va sur https://vercel.com, connecte ton compte GitHub, importe le projet.
3. Dans les réglages Vercel, ajoute les deux mêmes variables d'environnement
   (`NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Clique sur **Deploy**. Ton site est en ligne sur une adresse `*.vercel.app`.
5. Achète ton nom de domaine (ex. kaaylouyer.sn ou .com) puis, dans Vercel,
   va dans **Settings > Domains** pour le connecter — Vercel te donne les
   enregistrements DNS à ajouter chez ton registrar.

## Ce qui manque encore (à construire dans les prochaines sessions)

- Vrais comptes admin (Supabase Auth) au lieu d'un mot de passe unique partagé
- Recherche par carte
- Messagerie interne (pour l'instant, contact direct via WhatsApp)
- Mise en avant payante des annonces (pour la phase de commercialisation)
- Upload de vraies photos (actuellement juste un bandeau de couleur)

## Structure du projet

```
app/
  page.tsx              → page d'accueil (recherche + grille d'annonces)
  annonce/[id]/page.tsx → détail d'une annonce
  deposer/page.tsx      → formulaire de dépôt d'annonce
components/
  Header.tsx
  ListingCard.tsx
lib/
  supabaseClient.ts      → connexion à Supabase
  types.ts               → types et listes (villes, types de biens)
supabase/
  schema.sql              → à exécuter une fois dans Supabase
```
