import { TYPES_BIEN, VILLES } from "@/lib/types";

export type Filters = {
  ville: string;
  type: string;
  budgetMin: string;
  budgetMax: string;
  pieces: string;
  meuble: string; // "" | "oui" | "non"
};

export const FILTRES_VIDES: Filters = {
  ville: "",
  type: "",
  budgetMin: "",
  budgetMax: "",
  pieces: "",
  meuble: "",
};

const fieldClass = "w-full border border-encre/15 rounded px-3 py-2.5 bg-sable text-sm";
const labelClass = "block text-xs font-semibold text-indigo mb-1";

export default function FiltersPanel({
  filters,
  onChange,
  onReset,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  onReset: () => void;
}) {
  function set<K extends keyof Filters>(key: K, value: Filters[K]) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-indigo">Filtres</h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-mono text-terre hover:text-terreDeep transition-colors"
        >
          Réinitialiser
        </button>
      </div>

      <div>
        <label className={labelClass}>Ville</label>
        <select value={filters.ville} onChange={(e) => set("ville", e.target.value)} className={fieldClass}>
          <option value="">Toutes les villes</option>
          {VILLES.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass}>Type de bien</label>
        <select value={filters.type} onChange={(e) => set("type", e.target.value)} className={fieldClass}>
          <option value="">Tous les types</option>
          {TYPES_BIEN.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass}>Budget (FCFA / mois)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.budgetMin}
            onChange={(e) => set("budgetMin", e.target.value)}
            className={fieldClass}
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.budgetMax}
            onChange={(e) => set("budgetMax", e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Nombre de pièces</label>
        <select value={filters.pieces} onChange={(e) => set("pieces", e.target.value)} className={fieldClass}>
          <option value="">Indifférent</option>
          <option value="1">1 pièce</option>
          <option value="2">2 pièces</option>
          <option value="3">3 pièces</option>
          <option value="4">4 pièces</option>
          <option value="5">5 pièces et +</option>
        </select>
      </div>

      <div>
        <label className={labelClass}>Meublé</label>
        <select value={filters.meuble} onChange={(e) => set("meuble", e.target.value)} className={fieldClass}>
          <option value="">Indifférent</option>
          <option value="oui">Meublé</option>
          <option value="non">Non meublé</option>
        </select>
      </div>
    </div>
  );
}
