"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Listing, TYPES_BIEN, VILLES } from "@/lib/types";
import Header from "@/components/Header";
import ListingCard from "@/components/ListingCard";

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [ville, setVille] = useState("");
  const [type, setType] = useState("");
  const [budget, setBudget] = useState("");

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

  const filtered = listings.filter((l) => {
    if (ville && l.ville !== ville) return false;
    if (type && l.type !== type) return false;
    if (budget && l.prix > Number(budget)) return false;
    return true;
  });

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

        <div className="bg-[#FBF8F0] border border-encre/10 rounded-md p-4 grid grid-cols-1 md:grid-cols-4 gap-3 mb-8">
          <select value={ville} onChange={(e) => setVille(e.target.value)} className="border border-encre/15 rounded px-3 py-2 bg-sable text-sm">
            <option value="">Toutes les villes</option>
            {VILLES.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="border border-encre/15 rounded px-3 py-2 bg-sable text-sm">
            <option value="">Tous les types</option>
            {TYPES_BIEN.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Budget max (FCFA)"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="border border-encre/15 rounded px-3 py-2 bg-sable text-sm"
          />
          <button
            onClick={() => { setVille(""); setType(""); setBudget(""); }}
            className="border border-indigo text-indigo rounded px-3 py-2 text-sm font-semibold hover:bg-indigo hover:text-white transition-colors"
          >
            Réinitialiser
          </button>
        </div>

        <div className="font-mono text-xs text-encre/60 mb-4">
          {loading ? "Chargement…" : `${filtered.length} annonce(s) disponible(s)`}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 border border-dashed border-encre/20 rounded-md text-encre/60">
            Aucune annonce ne correspond à votre recherche pour l&apos;instant.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pb-16">
          {filtered.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </main>
    </>
  );
}
