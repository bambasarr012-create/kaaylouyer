"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Listing } from "@/lib/types";

const FAVORIS_KEY = "kaaylouyer_favoris";

function getFavoris(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(FAVORIS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function fmtPrix(p: number) {
  return p.toLocaleString("fr-FR") + " FCFA";
}

function fmtDate(iso: string) {
  const date = new Date(iso);
  const jours = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (jours <= 0) return "Publié aujourd'hui";
  if (jours === 1) return "Publié hier";
  if (jours < 30) return `Publié il y a ${jours} jours`;
  return `Publié le ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}`;
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const [favori, setFavori] = useState(false);

  useEffect(() => {
    setFavori(getFavoris().includes(listing.id));
  }, [listing.id]);

  function toggleFavori(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const current = getFavoris();
    const next = current.includes(listing.id)
      ? current.filter((id) => id !== listing.id)
      : [...current, listing.id];
    window.localStorage.setItem(FAVORIS_KEY, JSON.stringify(next));
    setFavori(next.includes(listing.id));
  }

  const photo = listing.photos?.[0];

  return (
    <Link
      href={`/annonce/${listing.id}`}
      className="block bg-[#FBF8F0] border border-encre/10 rounded-md overflow-hidden hover:-translate-y-0.5 hover:shadow-lg transition-all"
    >
      <div className="relative aspect-[4/3] bg-[repeating-linear-gradient(135deg,#1c4a56_0px,#1c4a56_14px,#2a5e6c_14px,#2a5e6c_28px)]">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt={`${listing.type} — ${listing.quartier}, ${listing.ville}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        <span className="absolute top-3 left-3 font-display font-semibold text-indigo bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-sm shadow-sm">
          {fmtPrix(listing.prix)}
        </span>

        <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
          <span
            className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full shadow-sm ${
              listing.verified ? "bg-vert text-white" : "bg-white text-amber-700 border border-amber-300"
            }`}
          >
            {listing.verified ? "✓ Vérifié" : "⏳ En vérification"}
          </span>
          <button
            type="button"
            onClick={toggleFavori}
            aria-label={favori ? "Retirer des favoris" : "Ajouter aux favoris"}
            aria-pressed={favori}
            className="w-8 h-8 rounded-full bg-white/95 backdrop-blur shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
          >
            <svg
              viewBox="0 0 24 24"
              width={16}
              height={16}
              fill={favori ? "#B3562E" : "none"}
              stroke={favori ? "#B3562E" : "#201A14"}
              strokeWidth={2}
            >
              <path d="M12 21s-6.7-4.35-9.33-8.2C1.05 10.6 1.5 7.2 4.3 5.6c2.1-1.2 4.6-.6 6 1.1l1.7 2 1.7-2c1.4-1.7 3.9-2.3 6-1.1 2.8 1.6 3.25 5 1.63 7.2C18.7 16.65 12 21 12 21z" />
            </svg>
          </button>
        </div>
      </div>
      <div className="p-4">
        <div className="text-sm text-encre/60 mb-2">
          {listing.type} — {listing.quartier}, {listing.ville}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-encre/70 mb-2">
          <span>{listing.pieces ?? "?"} pièce(s)</span>
          <span>{listing.meuble ? "Meublé" : "Non meublé"}</span>
        </div>
        <div className="text-[11px] font-mono text-encre/45">{fmtDate(listing.created_at)}</div>
      </div>
    </Link>
  );
}
