# Plan: Módulo 2 — Dashboard de Rentabilidad
**Goal:** El usuario autenticado ve en `/dashboard` sus métricas financieras clave (Ganancia Bruta, Margen Bruto, EBIT, Ganancia Neta, Capital de Trabajo, Punto de Equilibrio, Burn Rate, Runway) calculadas en tiempo real desde sus registros de Supabase, con un gráfico de tendencia mensual y selector de período.
**Date:** 2026-04-23
**Status:** TASK-01 a TASK-10 completas — pendiente TASK-11 (QA manual)
**PRD ref:** `docs/PRD.md` §Core Features #2

## External Dependencies
- **Supabase** — ya validado y en uso (Módulo 1)
- **Recharts** — ya instalado, sin spike adicional

## Contexto de lo existente
- `src/lib/schemas/` — `DailyEntrySchema`, `MonthlyFixedSchema`, `AssetLiabilitySchema` ya definidos
- `src/lib/format/money.ts` — `formatMoney(cents, currency)` ya existe
- `src/lib/constants/currency.ts` — `CURRENCIES`, `DEFAULT_CURRENCY` ya definidos
- `src/lib/queries/reconciliation.ts` — patrón de query server-side ya establecido
- `src/app/(app)/dashboard/page.tsx` — placeholder listo, espera Módulo 2

---

## Task List

### Shared (hacer primero)

- [ ] **TASK-01**: Definir tipos de output del dashboard en `src/lib/finance/types.ts`
  - Input: PRD §Business Logic (fórmulas exactas), schemas existentes
  - Output: interfaces `DailyEntryRow`, `MonthlyFixedRow`, `AssetLiabilityRow`, `DashboardMetrics`, `MonthlySnapshot` exportadas como tipos TS. `DashboardMetrics` incluye: `grossProfit`, `grossMarginPct`, `ebit`, `netProfit`, `workingCapital`, `breakEvenRevenue`, `burnRate`, `runwayMonths` (todos en centavos o porcentaje según corresponda).
  - Agent: shared

- [ ] **TASK-02**: Implementar funciones de cálculo financiero en `src/lib/finance/calculations.ts` con tests Vitest en `src/lib/finance/calculations.test.ts`
  - Input: tipos de TASK-01, fórmulas de PRD §Business Logic
  - Output: funciones puras `calcGrossProfit`, `calcGrossMargin`, `calcEBIT`, `calcNetProfit`, `calcWorkingCapital`, `calcBreakEven`, `calcBurnRate`, `calcRunway`. Tests con al menos 1 caso normal + 1 caso edge (división por cero, burn rate positivo). `npx vitest run` pasa.
  - Agent: shared
  - Depends on: TASK-01

### Backend

- [ ] **TASK-03**: Query `getDashboardPeriodData(period)` en `src/lib/queries/dashboard.ts`
  - Input: `period: '30d' | '90d' | '180d' | '365d'`, cliente Supabase server
  - Output: `{ dailyEntries: DailyEntryRow[], monthlyFixed: MonthlyFixedRow[] }` filtrados por `auth.uid()` y el rango de fechas del período. Agrega totales por mes para el gráfico (`MonthlySnapshot[]`).
  - Agent: backend
  - Depends on: TASK-01

- [ ] **TASK-04**: Query `getLatestAssetsLiabilities()` en `src/lib/queries/dashboard.ts`
  - Input: cliente Supabase server
  - Output: `AssetLiabilityRow | null` del mes más reciente del usuario (para Capital de Trabajo y Runway).
  - Agent: backend
  - Depends on: TASK-01

### Frontend

- [ ] **TASK-05**: Componente `MetricCard` en `src/components/dashboard/MetricCard.tsx`
  - Input: props `{ label: string, value: string, sublabel?: string, status?: 'good' | 'warn' | 'bad' }`
  - Output: tarjeta con label, valor grande formateado, sublabel opcional, borde de color según status (verde/amarillo/rojo). Renderiza con datos mock.
  - Agent: frontend

- [ ] **TASK-06**: Componente `DashboardMetrics` en `src/components/dashboard/DashboardMetrics.tsx`
  - Input: props `{ metrics: DashboardMetrics, currency: CurrencyCode }` (tipos de TASK-01)
  - Output: grid 2×3 de `MetricCard` (Ganancia Bruta, Margen Bruto %, EBIT, Ganancia Neta, Capital de Trabajo, Punto de Equilibrio). Renderiza con mock data.
  - Agent: frontend
  - Depends on: TASK-01, TASK-05

- [ ] **TASK-07**: Componente `RunwayPanel` en `src/components/dashboard/RunwayPanel.tsx`
  - Input: props `{ burnRate: number, runwayMonths: number | null, cashCents: number, currency: CurrencyCode }`
  - Output: panel con Burn Rate mensual, Runway en meses con semáforo visual (≥6 verde, 3–5 amarillo, <3 rojo), y texto descriptivo. Muestra "Sin datos" si `runwayMonths === null`.
  - Agent: frontend
  - Depends on: TASK-01, TASK-05

- [ ] **TASK-08**: Componente `RevenueChart` en `src/components/dashboard/RevenueChart.tsx`
  - Input: props `{ snapshots: MonthlySnapshot[], currency: CurrencyCode }`
  - Output: `LineChart` de Recharts con 3 líneas — Ingresos, COGS, EBIT — por mes. Tooltip formateado con `formatMoney`. Responsivo via `ResponsiveContainer`. Muestra "Sin datos suficientes" si `snapshots.length < 2`.
  - Agent: frontend
  - Depends on: TASK-01

- [ ] **TASK-09**: Componente `PeriodSelector` en `src/components/dashboard/PeriodSelector.tsx`
  - Input: props `{ current: '30d' | '90d' | '180d' | '365d' }`
  - Output: botones de período (30d, 90d, 180d, 365d) que actualizan el searchParam `?period=` via `useRouter().push`. Resalta el período activo.
  - Agent: frontend

### Integration

- [ ] **TASK-10**: Actualizar `src/app/(app)/dashboard/page.tsx` con métricas reales
  - Input: TASK-02, TASK-03, TASK-04, TASK-06, TASK-07, TASK-08, TASK-09
  - Output: Server Component que (1) lee `searchParams.period` (default `'30d'`), (2) llama `getDashboardPeriodData` + `getLatestAssetsLiabilities`, (3) calcula `DashboardMetrics` con las funciones de `src/lib/finance/`, (4) pasa resultados a `DashboardMetrics` + `RunwayPanel` + `RevenueChart` + `PeriodSelector`. Mantiene `ReconciliationReminder`. Sin datos muestra estado vacío descriptivo.
  - Agent: shared
  - Depends on: TASK-02, TASK-03, TASK-04, TASK-06, TASK-07, TASK-08, TASK-09

- [ ] **TASK-11**: QA del dashboard — verificar cálculos contra datos reales
  - Input: usuario con al menos 3 entradas diarias y 1 mensual en Supabase
  - Output: checklist — métricas visibles, cálculos verificados manualmente con calculadora, gráfico renderiza, selector de período funciona, estado vacío se muestra sin datos. `npx tsc --noEmit` pasa.
  - Agent: shared
  - Depends on: TASK-10

---

## Prerequisito manual del usuario
- Ninguno nuevo — Supabase ya está conectado y las tablas existen.
- Para TASK-11: tener al menos algunos registros en daily_entries y monthly_fixed.
