# ARCHITECTURE — Business Financer

## Enfoques de producto comparados

### Approach A — App web full-stack con DB relacional gestionada
**Qué habilita:** un backend con autenticación, base de datos relacional (PostgreSQL) para registros financieros, cálculos deterministas server-side o en cliente, dashboard SSR/CSR.
**Latencia / Complejidad / Costo:** latencia baja (<300ms lecturas), complejidad media (un solo repo), costo bajo en tier gratuito (~$0–20/mes).
**Verdict:** CHOSEN — encaja hobby budget, multi-tenant simple con RLS, escala a 35 usuarios sobrada.

### Approach B — Cliente-pesado (SPA + IndexedDB local, sin backend)
**Qué habilita:** todo el cálculo y storage en el navegador, sync opcional a la nube. Cero costo servidor.
**Latencia / Complejidad / Costo:** latencia nula, complejidad alta para multi-dispositivo (un usuario en móvil + laptop necesita sync), costo $0.
**Verdict:** REJECTED — multi-tenant con email+password requiere backend; además el usuario probablemente querrá ver datos desde móvil y desktop, y sync manual es fricción.

### Approach C — BaaS puro (Firebase/Supabase-only, sin código server propio)
**Qué habilita:** frontend habla directamente a servicio gestionado (auth + DB + RLS). Cero backend custom.
**Latencia / Complejidad / Costo:** latencia baja, complejidad baja al inicio, costo bajo. Trade-off: lógica de negocio (fórmulas, forecasting) vive en cliente.
**Verdict:** CONSIDERED — viable. Es esencialmente una variante de A donde el backend es el BaaS. Se integra en las opciones de stack abajo.

---

## Opciones de Stack

### Option A — Next.js + Supabase + Vercel (TypeScript full-stack)
- **Frontend:** Next.js 15 App Router + React 19 + Tailwind + shadcn/ui
- **Backend:** Next.js Server Actions / Route Handlers
- **Validación:** Zod en cada boundary
- **DB:** Supabase Postgres con Row Level Security (aislamiento multi-tenant)
- **Auth:** Supabase Auth (email+password)
- **Gráficos:** Recharts o Tremor
- **Hosting:** Vercel (frontend) + Supabase (DB/auth)
- **Costo:** $0/mes en tiers gratuitos para 35 usuarios

**Por qué encaja el PRD:**
- "Hobby budget < $20/mes" → free tier ambos.
- "Multi-tenant con aislamiento estricto" → RLS de Supabase es la solución idiomática.
- "Web responsiva móvil + desktop" → Next.js + Tailwind es óptimo.
- "Migración a V2 con IA/LLM sin rewrite" → ecosistema TS con AI SDK de Vercel ya integrado.
- "Cálculos deterministas" → TypeScript con tipos estrictos para fórmulas financieras.

**Trade-off:** lock-in suave a Vercel/Supabase. Si escalas a enterprise, migras auth/DB.

---

### Option B — SvelteKit + Supabase + Cloudflare Pages
- **Frontend:** SvelteKit + Tailwind + shadcn-svelte
- **Backend:** SvelteKit server routes
- **DB/Auth:** Supabase (igual que A)
- **Hosting:** Cloudflare Pages (gratis, edge global)
- **Costo:** $0/mes

**Por qué encaja el PRD:**
- Bundle más pequeño que React → mejor en móvil.
- SvelteKit tiene sintaxis más concisa → menos código para mantener solo.

**Trade-off:** ecosistema más pequeño. Menos componentes UI financieros pre-hechos. Menos agentes/IA-friendly para V2 (menor corpus de entrenamiento).

---

### Option C — Remix + SQLite (Turso) + Fly.io
- **Frontend:** Remix + Tailwind
- **Backend:** Remix loaders/actions
- **DB:** Turso (SQLite distribuido) con esquema per-tenant
- **Auth:** Remix-Auth con email+password propio (bcrypt)
- **Hosting:** Fly.io (tier gratuito)
- **Costo:** $0/mes

**Por qué encaja el PRD:**
- SQLite es rapidísimo para 35 usuarios con 20k registros cada uno.
- Full control sobre auth (sin dependencia BaaS).

**Trade-off:** tú construyes auth (hashing, sessions, password reset) → más código, más superficie de bugs de seguridad. Menos sentido con hobby budget y timeline sin presión.

---

## Recomendación: Option A — Next.js + Supabase + Vercel

Razones específicas al PRD:
1. **Budget hobby:** ambos tiers gratuitos cubren 35 usuarios holgadamente.
2. **Multi-tenant:** RLS de Postgres es la forma más robusta de aislar datos financieros — más segura que filtrar en aplicación.
3. **Sin equipo, sin timeline:** maximiza componentes listos (shadcn/ui, Tremor para dashboards financieros, Recharts) → menos código custom.
4. **V2 con IA/LLM:** Vercel AI SDK se integra trivialmente cuando llegue el momento del forecasting inteligente.
5. **Web responsiva:** Next.js App Router + Tailwind es el camino más trillado y documentado → menos fricción.

Lo que se cede: dependencia de Vercel + Supabase (migrable si alguna vez hace falta).
