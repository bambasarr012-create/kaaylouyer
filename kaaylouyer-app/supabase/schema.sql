-- KaayLouyer — schéma de base de données Supabase
-- À exécuter dans Supabase : Project > SQL Editor > New query > coller > Run

create table listings (
  id uuid primary key default gen_random_uuid(),
  type text not null,               -- 'Appartement', 'Maison / villa', 'Chambre / colocation', 'Boutique / magasin', 'Bureau', 'Entrepôt'
  ville text not null,
  quartier text not null,
  prix integer not null,            -- loyer mensuel en FCFA
  pieces integer,
  meuble boolean default false,
  description text,
  contact_nom text not null,
  contact_whatsapp text not null,
  verified boolean default false,
  photos text[] default '{}',       -- URLs publiques des photos (bucket "listing-photos")
  created_at timestamptz default now()
);

-- Index pour accélérer les recherches par ville et par type
create index idx_listings_ville on listings (ville);
create index idx_listings_type on listings (type);

-- Sécurité : tout le monde peut LIRE les annonces, mais seule une requête via clé
-- "service_role" (utilisée côté serveur, jamais exposée au navigateur) peut modifier
-- le statut "verified". Le dépôt d'annonce (insert) est ouvert à tous pour l'instant.
alter table listings enable row level security;

create policy "Lecture publique des annonces"
  on listings for select
  using (true);

create policy "Dépôt public d'annonces"
  on listings for insert
  with check (true);

-- NOTE IMPORTANTE :
-- Ces règles sont volontairement simples pour la phase de lancement (pas de comptes
-- utilisateurs). Cela veut dire que n'importe qui connaissant l'adresse de ton site
-- peut déposer une annonce. Aucune policy "update" ou "delete" n'est créée ici :
-- volontairement, seul le serveur (via la clé service_role, utilisée dans
-- app/api/admin/*) peut vérifier ou supprimer une annonce, en passant par
-- l'espace /admin protégé par mot de passe. N'ajoute jamais de policy update/delete
-- publique tant qu'il n'y a pas de vrais comptes utilisateurs.

-- ============================================================================
-- STOCKAGE DES PHOTOS D'ANNONCES
-- ============================================================================
-- Le bucket de stockage ne peut pas être créé par une simple requête SQL classique
-- côté client : crée-le depuis le Dashboard Supabase, ou exécute le bloc ci-dessous
-- dans le SQL Editor (fonctionne car il utilise le schéma interne `storage`).

-- 1) Créer le bucket "listing-photos", public en lecture.
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

-- 2) Policy : lecture publique des fichiers du bucket (nécessaire même si le bucket
--    est "public", pour autoriser explicitement le select sur storage.objects).
create policy "Lecture publique des photos d'annonces"
  on storage.objects for select
  using (bucket_id = 'listing-photos');

-- 3) Policy : upload public dans ce bucket (pas de comptes utilisateurs pour l'instant,
--    donc tout le monde peut déposer une photo, au même titre que le dépôt d'annonce).
create policy "Upload public des photos d'annonces"
  on storage.objects for insert
  with check (bucket_id = 'listing-photos');

-- Comme pour la table listings, aucune policy update/delete publique n'est créée :
-- seule la clé service_role (utilisée côté serveur dans /admin) peut retirer une photo.
