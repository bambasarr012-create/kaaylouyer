"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Listing } from "@/lib/types";
import Header from "@/components/Header";
import ListingCard from "@/components/ListingCard";
import FiltersPanel, { Filters, FILTRES_VIDES } from "@/components/FiltersPanel";

type Tri = "recent" | "prix_asc" | "prix_desc";

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>(FILTRES_VIDES);
  const [tri, setTri] = useState<Tri>("recent");
  const [filtresOuverts, setFiltresOuverts] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) setListings(data as Listing[]);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    const result = listings.filter((l) => {
      if (filters.ville && l.ville !== filters.ville) return false;
      if (filters.type && l.type !== filters.type) return false;
      if (filters.budgetMin && l.prix < Number(filters.budgetMin)) return false;
      if (filters.budgetMax && l.prix > Number(filters.budgetMax)) return false;
      if (filters.pieces) {
        const min = Number(filters.pieces);
        if (min >= 5) {
          if (!l.pieces || l.pieces < 5) return false;
        } else if (l.pieces !== min) {
          return false;
        }
      }
      if (filters.meuble === "oui" && !l.meuble) return false;
      if (filters.meuble === "non" && l.meuble) return false;
      return true;
    });

    const sorted = [...result];
    if (tri === "prix_asc") sorted.sort((a, b) => a.prix - b.prix);
    else if (tri === "prix_desc") sorted.sort((a, b) => b.prix - a.prix);
    else sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return sorted;
  }, [listings, filters, tri]);

  return (
    <>
      <div className="bg-vert text-white text-center py-2 text-xs font-mono tracking-wide">
        🚀 PHASE DE LANCEMENT — DÉPÔT D&apos;ANNONCE 100% GRATUIT
      </div>
      <Header />
      <main className="max-w-6xl mx-auto px-6">
        <div className="py-10">
          <div className="font-mono text-xs uppercase tracking-widest text-terre mb-2">
            Sénégal · Location immobilière
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-indigo max-w-2xl">
            Trouvez un logement vérifié, sans mauvaise surprise.
          </h1>
          <p className="text-encre/70 max-w-xl mt-2">
            Appartements, maisons, boutiques et bureaux à louer à Dakar et dans les environs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFiltresOuverts(true)}
          className="md:hidden w-full mb-6 border border-indigo text-indigo rounded px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2"
        >
          <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
          </svg>
          Filtrer
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8 pb-16">
          <aside className="hidden md:block">
            <div className="sticky top-24 bg-[#FBF8F0] border border-encre/10 rounded-md p-4">
              <FiltersPanel filters={filters} onChange={setFilters} onReset={() => setFilters(FILTRES_VIDES)} />
            </div>
          </aside>

          <div>
            <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
              <div className="font-mono text-xs text-encre/60">
                {loading ? "Chargement…" : `${filtered.length} annonce(s) disponible(s)`}
              </div>
              <label className="flex items-center gap-2 text-xs font-mono text-encre/60">
                Trier par
                <select
                  value={tri}
                  onChange={(e) => setTri(e.target.value as Tri)}
                  className="border border-encre/15 rounded px-2 py-1.5 bg-sable text-encre"
                >
                  <option value="recent">Plus récent</option>
                  <option value="prix_asc">Prix croissant</option>
                  <option value="prix_desc">Prix décroissant</option>
                </select>
              </label>
            </div>

            {!loading && filtered.length === 0 && (
              <div className="text-center py-16 border border-dashed border-encre/20 rounded-md text-encre/60">
                Aucune annonce ne correspond à votre recherche pour l&apos;instant.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          </div>
        </div>
      </main>

      {filtresOuverts && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div className="absolute inset-0 bg-encre/50" onClick={() => setFiltresOuverts(false)} />
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm bg-sable overflow-y-auto p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display font-semibold text-lg text-indigo">Filtres</span>
              <button
                type="button"
                onClick={() => setFiltresOuverts(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-encre/10"
              >
                <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <FiltersPanel filters={filters} onChange={setFilters} onReset={() => setFilters(FILTRES_VIDES)} />
            <button
              type="button"
              onClick={() => setFiltresOuverts(false)}
              className="w-full mt-6 bg-terre hover:bg-terreDeep text-white font-bold py-3 rounded transition-colors"
            >
              Voir {filtered.length} annonce(s)
            </button>
          </div>
        </div>
      )}
    </>
  );
}
