// SPIKE STATUS: PASSED 2026-04-22 — Supabase JS v2
// Validado: auth admin createUser/deleteUser, signInWithPassword, RLS SELECT/INSERT,
//           WITH CHECK bloquea suplantación, aislamiento multi-tenant entre 2 usuarios.
// Valida: env vars, conexión, auth admin, insert con RLS, aislamiento multi-tenant
//
// Uso: npx tsx scripts/spike-supabase.ts
//
// Requisitos previos en Supabase (panel web):
//   En SQL Editor, ejecutar UNA VEZ:
//     create table if not exists public.spike_entries (
//       id uuid primary key default gen_random_uuid(),
//       user_id uuid not null references auth.users(id) on delete cascade,
//       note text not null,
//       created_at timestamptz not null default now()
//     );
//     alter table public.spike_entries enable row level security;
//     create policy "owner_rw" on public.spike_entries
//       for all using (user_id = auth.uid()) with check (user_id = auth.uid());

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey) {
  console.error("✗ Faltan env vars. Requerido: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const suffix = Date.now();
const emailA = `spike${suffix}a@gmail.com`;
const emailB = `spike${suffix}b@gmail.com`;
const password = `Spike!${suffix}Pwd`;

async function main() {
  console.log("--- Spike: Supabase ---");

  const admin = createClient(url!, serviceKey!, { auth: { persistSession: false } });

  // Crear 2 usuarios via admin API (bypassa confirmación de email y rate limit)
  console.log("\n[1/6] Crear usuario A via admin API...");
  const userA = await admin.auth.admin.createUser({ email: emailA, password, email_confirm: true });
  if (userA.error) throw new Error(`✗ createUser A: ${userA.error.message}`);
  const uidA = userA.data.user!.id;
  console.log("  ✓ User A:", uidA);

  console.log("\n[2/6] Crear usuario B via admin API...");
  const userB = await admin.auth.admin.createUser({ email: emailB, password, email_confirm: true });
  if (userB.error) throw new Error(`✗ createUser B: ${userB.error.message}`);
  const uidB = userB.data.user!.id;
  console.log("  ✓ User B:", uidB);

  // Cliente A con sesión propia
  const clientA = createClient(url!, anonKey!, { auth: { persistSession: false } });
  const signinA = await clientA.auth.signInWithPassword({ email: emailA, password });
  if (signinA.error) throw new Error(`✗ Signin A: ${signinA.error.message}`);

  // Cliente B con sesión propia
  const clientB = createClient(url!, anonKey!, { auth: { persistSession: false } });
  const signinB = await clientB.auth.signInWithPassword({ email: emailB, password });
  if (signinB.error) throw new Error(`✗ Signin B: ${signinB.error.message}`);

  console.log("\n[3/6] Insert de A con su sesión...");
  const insertA = await clientA.from("spike_entries").insert({ user_id: uidA, note: "fila de A" }).select().single();
  if (insertA.error) throw new Error(`✗ Insert A: ${insertA.error.message}`);
  console.log("  ✓ Fila insertada:", insertA.data.id);

  console.log("\n[4/6] A lee su propia fila...");
  const selfA = await clientA.from("spike_entries").select("*");
  if (selfA.error) throw new Error(`✗ Select A: ${selfA.error.message}`);
  if (!selfA.data || selfA.data.length === 0) throw new Error("✗ A no ve su propia fila (RLS mal configurada)");
  console.log(`  ✓ A ve ${selfA.data.length} fila(s) propia(s)`);

  console.log("\n[5/6] Aislamiento: B NO debe ver la fila de A...");
  const otherRead = await clientB.from("spike_entries").select("*");
  if (otherRead.error) throw new Error(`✗ Select B: ${otherRead.error.message}`);
  const leaked = (otherRead.data ?? []).some((r: { user_id: string }) => r.user_id === uidA);
  if (leaked) throw new Error("✗ FUGA DE DATOS — B ve fila de A");
  console.log(`  ✓ B ve ${(otherRead.data ?? []).length} fila(s) (ninguna de A)`);

  console.log("\n[6/6] B intenta insertar con user_id de A (debe fallar por WITH CHECK)...");
  const spoof = await clientB.from("spike_entries").insert({ user_id: uidA, note: "suplantación" });
  if (!spoof.error) throw new Error("✗ B logró insertar fila con user_id de A — WITH CHECK no está activo");
  console.log("  ✓ Insert bloqueado correctamente:", spoof.error.message);

  // Cleanup
  console.log("\nCleanup...");
  await admin.from("spike_entries").delete().in("user_id", [uidA, uidB]);
  await admin.auth.admin.deleteUser(uidA);
  await admin.auth.admin.deleteUser(uidB);
  console.log("  ✓ Usuarios y datos de prueba eliminados");

  console.log("\n✓ Spike PASSED. Validado: conexión, auth admin, sesiones, RLS read/write, WITH CHECK, aislamiento multi-tenant.");
  console.log("  → Listo para TASK-05: configurar clientes SSR.");
}

main().catch((err) => {
  console.error("\n✗ Spike FAILED:", err.message);
  process.exit(1);
});
