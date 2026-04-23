# Plan: Módulo 1 — Ingreso Híbrido de Datos
**Goal:** Usuario autenticado puede registrar entradas diarias (ventas, COGS, gastos variables) y mensuales (gastos fijos, activos, pasivos), con recordatorio de conciliación semanal.
**Date:** 2026-04-22
**Status:** IN PROGRESS
**PRD ref:** `docs/PRD.md` §Core Features #1

## External Dependencies
- **Supabase** (Postgres + Auth) — spike needed: YES (primer uso en este repo)

## Alcance del Módulo
Cubre: auth email+password, esquema DB multi-tenant con RLS, preferencia de moneda por usuario, formularios de ingreso diario y mensual, lista/edición de registros, notificación de conciliación semanal.

Fuera de alcance (otros módulos): dashboard de métricas (Módulo 2), flujo de efectivo (Módulo 3), pronósticos (Módulo 4).

---

## Task List

### Shared (hacer primero)

- [ ] **TASK-01**: Definir tipos y Zod schemas en `src/lib/schemas/entries.ts`
  - Input: PRD §Business Logic, monedas GTQ/USD/EUR
  - Output: `DailyEntrySchema`, `MonthlyFixedSchema`, `AssetLiabilitySchema`, `CurrencySchema` exportados como tipos TS y validadores Zod
  - Agent: shared

- [ ] **TASK-02**: Definir constantes en `src/lib/constants/currency.ts`
  - Input: lista de monedas permitidas
  - Output: `CURRENCIES = ['GTQ','USD','EUR']` con símbolos, locale y label en español
  - Agent: shared

- [ ] **TASK-03**: Helper de formateo monetario en `src/lib/format/money.ts`
  - Input: monto `number` (en centavos) + currency code
  - Output: función `formatMoney(cents, currency)` con `Intl.NumberFormat`
  - Agent: shared
  - Depends on: TASK-02

### Backend

- [ ] **TASK-04**: [GATE] Spike Supabase — validar conexión + auth + insert básico
  - Input: proyecto Supabase creado manualmente por el usuario, `.env.local` con URL + anon key
  - Output: `scripts/spike-supabase.ts` que crea un usuario de prueba, inserta una fila y la lee con RLS activa. Debe fallar sin sesión y pasar con sesión.
  - Agent: backend

- [ ] **TASK-05**: Configurar clientes Supabase SSR en `src/lib/supabase/`
  - Input: env vars validadas por spike
  - Output: `client.ts` (browser), `server.ts` (Server Components/Actions), `middleware.ts` (refresh de sesión) usando `@supabase/ssr`
  - Agent: backend
  - Depends on: TASK-04

- [ ] **TASK-06**: Escribir migración SQL del esquema en `supabase/migrations/0001_init.sql`
  - Input: PRD §Business Logic + multi-tenant por `auth.uid()`
  - Output: tablas `profiles` (user_id PK, currency, display_name, created_at), `daily_entries` (id, user_id, date, revenue_cents, cogs_cents, variable_opex_cents, note), `monthly_fixed` (id, user_id, year_month, fixed_opex_cents, note), `assets_liabilities` (id, user_id, year_month, current_assets_cents, current_liabilities_cents, cash_cents, interest_debt_cents). Todos con `numeric(14,2)` o `bigint` para centavos. Índices por (user_id, date) y (user_id, year_month).
  - Agent: backend
  - Depends on: TASK-04

- [ ] **TASK-07**: Habilitar RLS en todas las tablas + policies en `supabase/migrations/0002_rls.sql`
  - Input: TASK-06 aplicada
  - Output: `ENABLE ROW LEVEL SECURITY` + policies `user_id = auth.uid()` para SELECT/INSERT/UPDATE/DELETE en cada tabla
  - Agent: backend
  - Depends on: TASK-06

- [ ] **TASK-08**: Trigger de creación automática de `profiles` en `supabase/migrations/0003_profile_trigger.sql`
  - Input: schema existente
  - Output: función + trigger que al crear usuario en `auth.users` inserta fila en `profiles` con currency default `GTQ`
  - Agent: backend
  - Depends on: TASK-07

- [ ] **TASK-09**: Server Action `signUp` en `src/app/(auth)/actions.ts`
  - Input: email + password + Zod validation
  - Output: registra usuario vía Supabase Auth, redirige a `/dashboard`
  - Agent: backend
  - Depends on: TASK-05, TASK-08

- [ ] **TASK-10**: Server Actions `signIn` y `signOut` en `src/app/(auth)/actions.ts`
  - Input: credenciales validadas por Zod
  - Output: login/logout con Supabase, manejo de errores user-friendly (sin stack traces)
  - Agent: backend
  - Depends on: TASK-09

- [ ] **TASK-11**: Server Action `createDailyEntry` en `src/app/(app)/entries/actions.ts`
  - Input: `DailyEntrySchema` validado
  - Output: insert en `daily_entries` con `user_id = auth.uid()`, revalidate path
  - Agent: backend
  - Depends on: TASK-01, TASK-07

- [ ] **TASK-12**: Server Actions `updateDailyEntry` y `deleteDailyEntry`
  - Input: id + datos validados
  - Output: update/delete con RLS (falla silenciosa si no es del usuario)
  - Agent: backend
  - Depends on: TASK-11

- [ ] **TASK-13**: Server Actions `upsertMonthlyFixed` y `upsertAssetsLiabilities`
  - Input: `MonthlyFixedSchema` / `AssetLiabilitySchema` validados
  - Output: upsert por `(user_id, year_month)` usando `onConflict`
  - Agent: backend
  - Depends on: TASK-01, TASK-07

- [ ] **TASK-14**: Server Action `updateCurrencyPreference` en `src/app/(app)/settings/actions.ts`
  - Input: currency code validado contra `CurrencySchema`
  - Output: update en `profiles.currency`
  - Agent: backend
  - Depends on: TASK-02, TASK-08

- [ ] **TASK-15**: Query helper `getReconciliationStatus(userId)` en `src/lib/queries/reconciliation.ts`
  - Input: fecha actual
  - Output: `{ daysSinceLastEntry: number, needsReminder: boolean }` — true si es viernes/sábado y última entrada es de hace más de 5 días
  - Agent: backend
  - Depends on: TASK-11

### Frontend

- [ ] **TASK-16**: Layout raíz con font, metadata, y middleware de auth en `src/app/layout.tsx` + `src/middleware.ts`
  - Input: TASK-05
  - Output: middleware redirige no-autenticados a `/login`, autenticados a `/dashboard` desde `/`
  - Agent: frontend
  - Depends on: TASK-05

- [ ] **TASK-17**: Páginas `(auth)/login/page.tsx` y `(auth)/signup/page.tsx` (UI estática primero)
  - Input: Tailwind 4 base
  - Output: formularios con email + password, estado de loading, errores. Sin lógica aún.
  - Agent: frontend

- [ ] **TASK-18**: Componente `DailyEntryForm` en `src/components/entries/DailyEntryForm.tsx`
  - Input: tipos de TASK-01, helper money de TASK-03
  - Output: form con campos fecha, ventas, COGS, gastos variables, nota. `useFormState` + mostrar errores Zod. Renderiza con mock onSubmit.
  - Agent: frontend
  - Depends on: TASK-01, TASK-03

- [ ] **TASK-19**: Componente `MonthlyFixedForm` en `src/components/entries/MonthlyFixedForm.tsx`
  - Input: tipos de TASK-01
  - Output: form para mes seleccionado (year-month picker) con gastos fijos + nota
  - Agent: frontend
  - Depends on: TASK-01

- [ ] **TASK-20**: Componente `AssetsLiabilitiesForm` en `src/components/entries/AssetsLiabilitiesForm.tsx`
  - Input: tipos de TASK-01
  - Output: form para mes con activos circulantes, pasivos circulantes, efectivo, intereses de deuda
  - Agent: frontend
  - Depends on: TASK-01

- [ ] **TASK-21**: Componente `EntriesList` en `src/components/entries/EntriesList.tsx`
  - Input: array de entradas, currency preference
  - Output: tabla responsiva (cards en móvil, tabla en desktop) con fecha, montos formateados, botones edit/delete
  - Agent: frontend
  - Depends on: TASK-03

- [ ] **TASK-22**: Banner `ReconciliationReminder` en `src/components/ReconciliationReminder.tsx`
  - Input: prop `needsReminder: boolean`
  - Output: banner dismissible que sugiere revisar datos de la semana
  - Agent: frontend

- [ ] **TASK-23**: Selector de moneda en `src/components/settings/CurrencySelector.tsx`
  - Input: currency actual, TASK-02 constants
  - Output: dropdown con GTQ/USD/EUR que dispara Server Action on change
  - Agent: frontend
  - Depends on: TASK-02

### Integration

- [ ] **TASK-24**: Página `/login` y `/signup` cableadas a Server Actions
  - Input: TASK-10, TASK-17
  - Output: login/signup funcional end-to-end, redirect a `/dashboard` en éxito
  - Agent: shared
  - Depends on: TASK-10, TASK-17

- [ ] **TASK-25**: Página `/entries/daily/page.tsx` — lista + form
  - Input: TASK-11, TASK-12, TASK-18, TASK-21
  - Output: Server Component que carga entradas del usuario, renderiza `DailyEntryForm` + `EntriesList`. CRUD funciona end-to-end.
  - Agent: shared
  - Depends on: TASK-11, TASK-12, TASK-18, TASK-21

- [ ] **TASK-26**: Página `/entries/monthly/page.tsx` — form mensual fijos + activos/pasivos
  - Input: TASK-13, TASK-19, TASK-20
  - Output: Server Component con selector de mes + ambos forms. Upserts funcionales.
  - Agent: shared
  - Depends on: TASK-13, TASK-19, TASK-20

- [ ] **TASK-27**: Página `/settings/page.tsx` con selector de moneda
  - Input: TASK-14, TASK-23
  - Output: cambiar moneda persiste y se refleja en formateo en toda la app
  - Agent: shared
  - Depends on: TASK-14, TASK-23

- [ ] **TASK-28**: Integrar `ReconciliationReminder` en layout de `/entries/*`
  - Input: TASK-15, TASK-22
  - Output: banner aparece automáticamente cuando `needsReminder === true`
  - Agent: shared
  - Depends on: TASK-15, TASK-22

- [ ] **TASK-29**: Navegación principal en `src/components/AppNav.tsx` + integración en layout `(app)`
  - Input: páginas de TASK-25/26/27
  - Output: nav responsivo con links a Diario, Mensual, Ajustes, Cerrar sesión
  - Agent: frontend
  - Depends on: TASK-25, TASK-26, TASK-27

- [ ] **TASK-30**: QA manual end-to-end del módulo
  - Input: todo lo anterior
  - Output: checklist verificado — signup → login → entrada diaria → entrada mensual → edición → borrado → cambio de moneda → logout. RLS probada con 2 usuarios distintos.
  - Agent: shared
  - Depends on: TASK-24, TASK-25, TASK-26, TASK-27, TASK-28, TASK-29

---

## Prerequisito manual del usuario (antes de TASK-04)
1. Crear proyecto en https://supabase.com (free tier)
2. Copiar `Project URL` y `anon public key` del panel Settings → API
3. Copiar `service_role key` (solo para scripts locales, nunca commit)
4. Llenar `.env.local` copiándolo de `.env.example`
5. Instalar Supabase CLI si quieres aplicar migraciones desde terminal: `brew install supabase/tap/supabase`
