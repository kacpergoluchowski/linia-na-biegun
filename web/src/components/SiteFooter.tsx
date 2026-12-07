import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="text-cream/90 px-6 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm font-medium text-shadow-night text-shadow-sm">
      Rozmowy nie są nagrywane ·{" "}
      <Link href="/prywatnosc" className="underline underline-offset-2">
        Prywatność
      </Link>
    </footer>
  );
}
