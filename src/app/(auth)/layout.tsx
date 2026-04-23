import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Business Financer
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Controla la salud financiera de tu negocio.
          </p>
        </header>
        <main className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
          {children}
        </main>
      </div>
    </div>
  );
}
