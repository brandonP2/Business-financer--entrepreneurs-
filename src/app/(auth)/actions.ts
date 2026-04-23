"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = { error?: string; success?: boolean; email?: string };

const CredentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(128, "La contraseña es demasiado larga"),
});

function parseCredentials(formData: FormData):
  | { ok: true; email: string; password: string }
  | { ok: false; error: string; email?: string } {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  };
  if (typeof raw.email !== "string" || typeof raw.password !== "string") {
    return { ok: false, error: "Formulario inválido." };
  }
  const parsed = CredentialsSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
      email: typeof raw.email === "string" ? raw.email : undefined,
    };
  }
  return { ok: true, ...parsed.data };
}

export async function signUp(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = parseCredentials(formData);
  if (!parsed.ok) return { error: parsed.error, email: parsed.email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.email,
    password: parsed.password,
  });

  if (error) return { error: "No se pudo crear la cuenta. Verifica tus datos.", email: parsed.email };
  redirect("/dashboard");
}

export async function signIn(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = parseCredentials(formData);
  if (!parsed.ok) return { error: parsed.error, email: parsed.email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.email,
    password: parsed.password,
  });

  if (error) return { error: "Correo o contraseña incorrectos.", email: parsed.email };
  redirect("/dashboard");
}

export async function signOut(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
