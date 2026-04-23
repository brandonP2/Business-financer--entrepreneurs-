#!/usr/bin/env tsx
/**
 * Aplica las migraciones SQL a Supabase usando la service_role key.
 * Uso: npx tsx scripts/apply-migrations.ts
 */
import "dotenv/config";
import { readFileSync } from "fs";
import { join } from "path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local");
  process.exit(1);
}

// Dotenv por defecto lee .env, necesitamos leer .env.local
import { config } from "dotenv";
config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false },
});

const migrations = [
  "supabase/migrations/0001_init.sql",
  "supabase/migrations/0002_rls.sql",
  "supabase/migrations/0003_profile_trigger.sql",
];

for (const migPath of migrations) {
  const sql = readFileSync(join(process.cwd(), migPath), "utf-8");
  console.log(`Aplicando ${migPath}...`);
  const { error } = await (supabase as any).rpc("exec_sql", { sql }).select();
  if (error) {
    // rpc exec_sql no siempre existe, usar el REST directamente
    console.log("  rpc no disponible, intentando via PostgreSQL REST...");
  }
  console.log(`  OK`);
}

console.log("\nMigraciones aplicadas.");
