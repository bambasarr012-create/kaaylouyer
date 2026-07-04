"use client";

import { useEffect, useState, FormEvent } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Listing } from "@/lib/types";
import Header from "@/components/Header";

function fmtPrix(p: number) {
  return p.toLocaleString("fr-FR") + " FCFA";
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [checking, setChecking] = useState(false);

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Récupère un mot de passe déjà validé pendant cette session de navigateur
  useEffect(() => {
    const saved = sessionStorage.getItem("kaaylouyer_admin_pw");
    if (saved) {
      setPassword(saved);
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (authed) loadListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  async function loadListings() {
    setLoading(true);
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setListings(data as Listing[]);
    setLoading(false);
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setChecking(true);
    setAuthError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setChecking(false);
    if (res.ok) {
      sessionStorage.setItem("kaaylouyer_admin_pw", password);
      setAuthed(true);
    } else {
      const data = await res.json().catch(() => ({}));
      setAuthError(data.error || "Mot de passe incorrect.");
    }
  }

  function logout() {
    sessionStorage.removeItem("kaaylouyer_admin_pw");
    setAuthed(false);
    setPassword("");
  }

  async function toggleVerified(l: Listing) {
    setBusyId(l.id);
    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: l.id, verified: !l.verified, password }),
    });
    if (res.ok) {
      setListings((prev) =>
        prev.map((x) => (x.id === l.id ? { ...x, verified: !x.verified } : x))
      );
    } else if (res.status === 401) {
      alert("Session expirée, reconnectez-vous.");
      logout();
    }
    setBusyId(null);
  }

  async function deleteListing(l: Listing) {
    if (!confirm(`Supprimer définitivement l'annonce "${l.type} — ${l.quartier}" ?`)) return;
    setBusyId(l.id);
    const res = await fetch("/api/admin/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: l.id, password }),
    });
    if (res.ok) {
      setListings((prev) => prev.filter((x) => x.id !== l.id));
    } else if (res.status === 401) {
      alert("Session expirée, reconnectez-vous.");
      logout();
    }
    setBusyId(null);
  }

  if (!authed) {
    return (
      <>
        <Header />
        <main className="max-w-sm mx-auto px-6 py-20">
          <h1 className="font-display text-2xl font-semibold text-indigo mb-1">Espace admin</h1>
          <p className="text-encre/60 text-sm mb-6">Réservé à l&apos;équipe KaayLouyer.</p>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mot de passe admin"
              required
              className="w-full border border-encre/15 rounded px-3 py-2.5 bg-[#FBF8F0] text-sm"
            />
            {authError && <p className="text-terreDeep text-sm">{authError}</p>}
            <button
              type="submit"
              disabled={checking}
              className="w-full bg-indigo hover:bg-indigo2 text-white font-bold py-2.5 rounded transition-colors disabled:opacity-60"
            >
              {checking ? "Vérification…" : "Se connecter"}
            </button>
          </form>
        </main>
      </>
    );
  }

  const pending = listings.filter((l) => !l.verified);
  const verified = listings.filter((l) => l.verified);

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-semibold text-indigo">Espace admin</h1>
          <button onClick={logout} className="text-sm text-encre/60 underline">
            Se déconnecter
          </button>
        </div>

        {loading && <p className="text-encre/60 text-sm">Chargement…</p>}

        {!loading && (
          <>
            <section className="mb-10">
              <h2 className="font-display text-lg font-semibold text-terre mb-3">
                En attente de vérification ({pending.length})
              </h2>
              {pending.length === 0 && (
                <p className="text-encre/50 text-sm">Rien à vérifier pour l&apos;instant.</p>
              )}
              <div className="space-y-2">
                {pending.map((l) => (
                  <AdminRow key={l.id} l={l} busy={busyId === l.id} onToggle={toggleVerified} onDelete={deleteListing} />
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-vert mb-3">
                Vérifiées ({verified.length})
              </h2>
              <div className="space-y-2">
                {verified.map((l) => (
                  <AdminRow key={l.id} l={l} busy={busyId === l.id} onToggle={toggleVerified} onDelete={deleteListing} />
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}

function AdminRow({
  l,
  busy,
  onToggle,
  onDelete,
}: {
  l: Listing;
  busy: boolean;
  onToggle: (l: Listing) => void;
  onDelete: (l: Listing) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 bg-[#FBF8F0] border border-encre/10 rounded px-4 py-3">
      <div className="min-w-0">
        <div className="font-semibold text-indigo text-sm truncate">
          {l.type} — {l.quartier}, {l.ville}
        </div>
        <div className="text-xs text-encre/60">
          {fmtPrix(l.prix)}/mois · {l.contact_nom} · {l.contact_whatsapp}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          disabled={busy}
          onClick={() => onToggle(l)}
          className={`text-xs font-semibold px-3 py-2 rounded transition-colors disabled:opacity-50 ${
            l.verified ? "border border-encre/20 text-encre/70" : "bg-vert text-white"
          }`}
        >
          {busy ? "…" : l.verified ? "Retirer la vérification" : "Marquer vérifiée"}
        </button>
        <button
          disabled={busy}
          onClick={() => onDelete(l)}
          className="text-xs font-semibold px-3 py-2 rounded border border-terreDeep/40 text-terreDeep disabled:opacity-50"
        >
          Supprimer
        </button>
      </div>
    </div>
  );
}
