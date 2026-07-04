"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { TYPES_BIEN, VILLES } from "@/lib/types";
import Header from "@/components/Header";

export default function Deposer() {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);

    const { error } = await supabase.from("listings").insert({
      type: fd.get("type"),
      ville: fd.get("ville"),
      quartier: fd.get("quartier"),
      prix: Number(fd.get("prix")),
      pieces: fd.get("pieces") ? Number(fd.get("pieces")) : null,
      meuble: fd.get("meuble") === "on",
      description: fd.get("description"),
      contact_nom: fd.get("nom"),
      contact_whatsapp: fd.get("whatsapp"),
      verified: false,
    });

    setLoading(false);
    if (error) {
      setError("Une erreur est survenue. Réessayez ou contactez-nous directement.");
      console.error(error);
    } else {
      setSubmitted(true);
    }
  }

  if (submitted) {
    return (
      <>
        <Header />
        <main className="max-w-lg mx-auto px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-semibold text-indigo mb-2">Annonce publiée !</h2>
          <p className="text-encre/70 mb-6">
            Elle est en ligne dès maintenant avec le statut « vérification en cours ».
            Notre équipe vous contactera sur WhatsApp pour la valider.
          </p>
          <button
            onClick={() => router.push("/")}
            className="border border-indigo text-indigo font-semibold px-5 py-3 rounded hover:bg-indigo hover:text-white transition-colors"
          >
            Retour aux annonces
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-lg mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-semibold text-indigo mb-1">Déposer une annonce</h1>
        <p className="text-encre/60 text-sm mb-6">
          Gratuit pendant le lancement. Votre annonce sera vérifiée par notre équipe avant
          d&apos;apparaître comme « vérifiée ».
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-indigo mb-1">Type de bien</label>
              <select name="type" required className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm">
                {TYPES_BIEN.map((t) => (<option key={t}>{t}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-indigo mb-1">Ville</label>
              <select name="ville" required className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm">
                {VILLES.map((v) => (<option key={v}>{v}</option>))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-indigo mb-1">Quartier</label>
            <input name="quartier" required placeholder="ex : Sacré-Cœur, Mermoz…" className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-indigo mb-1">Loyer mensuel (FCFA)</label>
              <input name="prix" type="number" required min={0} className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-indigo mb-1">Nombre de pièces</label>
              <input name="pieces" type="number" min={1} className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="meuble" /> Meublé
          </label>

          <div>
            <label className="block text-xs font-semibold text-indigo mb-1">Description</label>
            <textarea name="description" rows={3} placeholder="Étage, sécurité, proximité…" className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-indigo mb-1">Votre nom</label>
              <input name="nom" required className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-indigo mb-1">WhatsApp</label>
              <input name="whatsapp" type="tel" required placeholder="+221 77 000 00 00" className="w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm" />
            </div>
          </div>

          {error && <p className="text-terreDeep text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-terre hover:bg-terreDeep text-white font-bold py-3 rounded transition-colors disabled:opacity-60"
          >
            {loading ? "Publication…" : "Publier l'annonce"}
          </button>
        </form>
      </main>
    </>
  );
}
