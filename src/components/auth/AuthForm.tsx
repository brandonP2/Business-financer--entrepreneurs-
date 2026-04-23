"use client";

import { useActionState } from "react";

export type AuthFormState = {
  error?: string;
  success?: boolean;
  email?: string;
};

export type AuthAction = (
  state: AuthFormState,
  formData: FormData,
) => Promise<AuthFormState> | AuthFormState;

type Props = {
  mode: "login" | "signup";
  action: AuthAction;
};

const INITIAL: AuthFormState = {};

export default function AuthForm({ mode, action }: Props) {
  const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(
    action,
    INITIAL,
  );

  const submitLabel =
    mode === "login" ? "Iniciar sesión" : "Crear cuenta";
  const pendingLabel =
    mode === "login" ? "Iniciando sesión…" : "Creando cuenta…";

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="text-sm font-medium text-zinc-700"
        >
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={isPending}
          inputMode="email"
          className="h-12 rounded-lg border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 disabled:bg-zinc-100"
          placeholder="tu@correo.com"
          defaultValue={state.email ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-medium text-zinc-700"
        >
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={
            mode === "login" ? "current-password" : "new-password"
          }
          required
          minLength={8}
          disabled={isPending}
          className="h-12 rounded-lg border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 disabled:bg-zinc-100"
          placeholder="Mínimo 8 caracteres"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 inline-flex h-12 items-center justify-center rounded-lg bg-zinc-900 px-4 text-base font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
      >
        {isPending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
