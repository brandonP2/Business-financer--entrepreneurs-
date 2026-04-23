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

  const submitLabel   = mode === "login" ? "Iniciar sesión"  : "Crear cuenta";
  const pendingLabel  = mode === "login" ? "Iniciando sesión…" : "Creando cuenta…";

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {state.error}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium text-text-secondary">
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
          className="h-12 rounded-xl border border-border bg-surface px-3.5 text-base text-text-primary outline-none transition-colors duration-150 placeholder:text-text-muted focus:border-ink focus:ring-2 focus:ring-ink/10 disabled:cursor-not-allowed disabled:opacity-60"
          placeholder="tu@correo.com"
          defaultValue={state.email ?? ""}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-medium text-text-secondary">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={8}
          disabled={isPending}
          className="h-12 rounded-xl border border-border bg-surface px-3.5 text-base text-text-primary outline-none transition-colors duration-150 placeholder:text-text-muted focus:border-ink focus:ring-2 focus:ring-ink/10 disabled:cursor-not-allowed disabled:opacity-60"
          placeholder="Mínimo 8 caracteres"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 inline-flex h-12 items-center justify-center rounded-xl bg-ink px-6 text-base font-semibold text-cream transition-colors duration-150 hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
