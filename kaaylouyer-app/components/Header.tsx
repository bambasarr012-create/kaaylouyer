import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-sable/95 backdrop-blur border-b border-encre/10">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-display font-semibold text-xl text-indigo flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-terre inline-block" />
          KaayLouyer
        </Link>
        <Link
          href="/deposer"
          className="bg-terre hover:bg-terreDeep text-white font-semibold text-sm px-5 py-3 rounded transition-colors"
        >
          + Déposer une annonce
        </Link>
      </div>
    </header>
  );
}
