"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { TYPES_BIEN, VILLES } from "@/lib/types";
import Header from "@/components/Header";

const MAX_PHOTOS = 5;

export default function Deposer() {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  function handlePhotosChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const restant = MAX_PHOTOS - photos.length;
    const accepted = files.slice(0, restant);
    setPhotos((prev) => [...prev, ...accepted]);
    setPreviews((prev) => [...prev, ...accepted.map((f) => URL.createObjectURL(f))]);
  }

  function removePhoto(index: number) {
    URL.revokeObjectURL(previews[index]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function uploadPhotos(): Promise<string[]> {
    const urls: string[] = [];
    for (const file of photos) {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("listing-photos")
        .upload(path, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("listing-photos").getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      const photoUrls = await uploadPhotos();

      const { error: insertError } = await supabase.from("listings").insert({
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
        photos: photoUrls,
      });

      if (insertError) throw insertError;
      setSubmitted(true);
    } catch (err) {
      setError("Une erreur est survenue. Réessayez ou contactez-nous directement.");
      console.error(err);
    } finally {
      setLoading(false);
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
          <div>
            <label className="block text-xs font-semibold text-indigo mb-1">
              Photos ({photos.length}/{MAX_PHOTOS})
            </label>
            <div className="flex flex-wrap gap-3">
              {previews.map((src, i) => (
                <div key={src} className="relative w-20 h-20 rounded-lg overflow-hidden border border-encre/15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    aria-label="Retirer cette photo"
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-encre/70 text-white text-xs flex items-center justify-center hover:bg-encre"
                  >
                    ✕
                  </button>
                </div>
              ))}

              {photos.length < MAX_PHOTOS && (
                <label className="w-20 h-20 rounded-lg border-2 border-dashed border-encre/25 flex flex-col items-center justify-center text-encre/50 text-xs cursor-pointer hover:border-terre hover:text-terre transition-colors">
                  <span className="text-xl leading-none mb-1">+</span>
                  Ajouter
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotosChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            <p className="text-[11px] text-encre/45 mt-1.5">
              Jusqu&apos;à {MAX_PHOTOS} photos. La première sera utilisée comme photo de couverture.
            </p>
          </div>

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
