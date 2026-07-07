"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Listing } from "@/lib/types";
import Header from "@/components/Header";

function fmtPrix(p: number) {
  return p.toLocaleString("fr-FR") + " FCFA";
}

export default function AnnonceDetail() {
  const params = useParams();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [photoActive, setPhotoActive] = useState(0);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("listings")
        .select("*")
        .eq("id", params.id)
        .single();
      setListing(data as Listing);
      setLoading(false);
    }
    load();
  }, [params.id]);

  if (loading) return (<><Header /><div className="max-w-2xl mx-auto px-6 py-16 text-center text-encre/60">Chargement…</div></>);
  if (!listing) return (<><Header /><div className="max-w-2xl mx-auto px-6 py-16 text-center text-encre/60">Annonce introuvable.</div></>);

  const whatsappMsg = encodeURIComponent(
    `Bonjour, je suis intéressé(e) par votre annonce sur KaayLouyer : ${listing.type} à ${listing.quartier}, ${listing.ville} (${fmtPrix(listing.prix)}/mois).`
  );
  const whatsappUrl = `https://wa.me/${listing.contact_whatsapp.replace(/[^0-9]/g, "")}?text=${whatsappMsg}`;

  const photos = listing.photos ?? [];
  const photoAffichee = photos[photoActive] ?? photos[0];

  return (
    <>
      <Header />
      <main className="max-w-2xl mx-auto px-6 py-10">
        <div className="mb-5">
          <div className="h-48 rounded-md relative overflow-hidden bg-[repeating-linear-gradient(135deg,#1c4a56_0px,#1c4a56_14px,#2a5e6c_14px,#2a5e6c_28px)]">
            {photoAffichee && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoAffichee}
                alt={`${listing.type} — ${listing.quartier}, ${listing.ville}`}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <span className={`absolute top-3 right-3 text-[11px] font-mono font-bold px-3 py-1 rounded-full ${listing.verified ? "bg-vert text-white" : "bg-white text-amber-700 border border-amber-300"}`}>
              {listing.verified ? "✓ Vérifié" : "⏳ En vérification"}
            </span>
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2 mt-2">
              {photos.map((photo, i) => (
                <button
                  key={photo}
                  type="button"
                  onClick={() => setPhotoActive(i)}
                  aria-label={`Voir la photo ${i + 1}`}
                  aria-current={i === photoActive}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-colors ${
                    i === photoActive ? "border-indigo" : "border-transparent hover:border-encre/20"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="font-display text-3xl font-semibold text-indigo">{fmtPrix(listing.prix)} / mois</div>
        <div className="text-encre/60 mb-4">
          {listing.type} — {listing.quartier}, {listing.ville} · {listing.pieces ?? "?"} pièce(s)
          {listing.meuble ? " · Meublé" : ""}
        </div>
        <p className="text-encre/80 mb-6">{listing.description || "Aucune description fournie."}</p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-vert hover:bg-[#255a41] text-white font-bold px-6 py-3 rounded transition-colors"
        >
          Contacter sur WhatsApp
        </a>
      </main>
    </>
  );
}
