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
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <Link href="/dashboard" className="text-sm font-semibold text-zinc-900">
          Business Financer
        </Link>
        <nav className="flex shrink-0 items-center gap-0.5">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-2 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 sm:px-2.5 sm:text-sm"
            >
              {l.label}
            </Link>
          ))}
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-md px-2 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 sm:px-2.5 sm:text-sm"
            >
              Salir
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
