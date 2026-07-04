import Link from "next/link";
import { Listing } from "@/lib/types";

function fmtPrix(p: number) {
  return p.toLocaleString("fr-FR") + " FCFA";
}

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/annonce/${listing.id}`}
      className="block bg-[#FBF8F0] border border-encre/10 rounded-md overflow-hidden hover:-translate-y-0.5 hover:shadow-lg transition-all"
    >
      <div className="h-36 relative bg-[repeating-linear-gradient(135deg,#1c4a56_0px,#1c4a56_14px,#2a5e6c_14px,#2a5e6c_28px)]">
        <span
          className={`absolute top-3 right-3 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
            listing.verified ? "bg-vert text-white" : "bg-white text-amber-700 border border-amber-300"
          }`}
        >
          {listing.verified ? "✓ Vérifié" : "⏳ En vérification"}
        </span>
      </div>
      <div className="p-4">
        <div className="font-display font-semibold text-lg text-indigo">
          {fmtPrix(listing.prix)} / mois
        </div>
        <div className="text-sm text-encre/60 mt-0.5 mb-2">
          {listing.type} — {listing.quartier}, {listing.ville}
        </div>
        <div className="flex gap-3 text-xs font-mono text-encre/70">
          <span>{listing.pieces ?? "?"} pièce(s)</span>
        </div>
      </div>
    </Link>
  );
}
