export type Listing = {
  id: string;
  type: string;
  ville: string;
  quartier: string;
  prix: number;
  pieces: number | null;
  meuble: boolean;
  description: string | null;
  contact_nom: string;
  contact_whatsapp: string;
  verified: boolean;
  photos: string[] | null;
  created_at: string;
};

export const TYPES_BIEN = [
  "Appartement",
  "Maison / villa",
  "Chambre / colocation",
  "Boutique / magasin",
  "Bureau",
  "Entrepôt",
];

export const VILLES = [
  "Dakar",
  "Pikine",
  "Guédiawaye",
  "Rufisque",
  "Thiès",
  "Mbour",
  "Touba",
  "Saint-Louis",
];
