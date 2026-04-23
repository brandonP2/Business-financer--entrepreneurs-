import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";

const LINKS = [
  { href: "/dashboard", label: "Panel" },
  { href: "/entries/daily", label: "Diario" },
  { href: "/entries/monthly", label: "Mensual" },
  { href: "/settings", label: "Ajustes" },
];

export default function AppNav() {
  return (
    <header className="border-b border-white/10 bg-ink">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-cream transition-opacity hover:opacity-80"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Business Financer
        </Link>
        <nav className="flex shrink-0 items-center gap-0.5">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-cream/70 transition-colors hover:bg-white/10 hover:text-cream sm:px-3 sm:text-sm"
            >
              {l.label}
            </Link>
          ))}
          <form action={signOut}>
            <button
              type="submit"
              className="ml-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-cream/50 transition-colors hover:bg-white/10 hover:text-cream/80 sm:px-3 sm:text-sm"
            >
              Salir
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
