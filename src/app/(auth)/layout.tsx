import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <header className="mb-10 text-center">
          <h1
            className="text-3xl font-semibold text-ink"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Business Financer
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Controla la salud financiera de tu negocio.
          </p>
        </header>
        <main className="rounded-2xl bg-surface p-8 shadow-sm ring-1 ring-border">
          {children}
        </main>
      </div>
    </div>
  );
}
