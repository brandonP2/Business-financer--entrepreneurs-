# Project: Business Financer

Un dueño de negocio registra ingresos diarios y costos mensuales → obtiene un panel en tiempo real con rentabilidad, runway y alertas de liquidez que puede usar para decidir si sobrevive, escala o ajusta.

## Quick Commands
- Dev server: `npm run dev` (Turbopack, http://localhost:3000)
- Type check: `npx tsc --noEmit`
- Lint: `npm run lint`
- Build: `npm run build`

## Tech Stack (elegido en Phase 0 — ver ARCHITECTURE.md)

| Layer | Tech | Versión | Notas |
|-------|------|---------|-------|
| Language | TypeScript | 5.x strict | `strict: true` en tsconfig |
| Framework | Next.js | 15 App Router + Turbopack | `src/app/` |
| UI | React | 19 | Server Components por defecto |
| Styling | Tailwind CSS | 4.x | |
| Validation | Zod | latest | en cada API boundary |
| DB | Supabase Postgres | — | Row Level Security obligatorio |
| Auth | Supabase Auth | — | email + password (sin OAuth v1) |
| Charts | Recharts | latest | para dashboards financieros |
| Fechas | date-fns | latest | formato es-GT, es-US, es-ES según moneda |
| Hosting | Vercel + Supabase | free tier | objetivo < $20/mes |
| LLM | ninguno (v1) | — | Vercel AI SDK reservado para v2 |

## Core Architecture
El usuario autenticado por Supabase Auth envía datos desde formularios React (Server Actions con validación Zod) → capa de datos en Postgres con RLS que filtra por `auth.uid()` garantizando aislamiento multi-tenant → los cálculos financieros (Ganancia Bruta, EBIT, Runway, etc.) se ejecutan server-side a partir de los registros del usuario → el dashboard renderiza en Server Components con Recharts para gráficos. Multi-moneda (GTQ, USD, EUR) es una preferencia por usuario, no hay conversión automática entre ellas.

## Key Patterns
- **Validación:** Zod en cada Server Action y Route Handler. Nunca confiar en tipos del cliente.
- **Aislamiento multi-tenant:** RLS en Postgres sobre `auth.uid()` — nunca filtrar por `user_id` solo en código aplicación.
- **Dinero:** almacenar montos como `integer` (centavos) o `numeric(14,2)`, nunca `float`. Consistencia en toda la pipeline.
- **Fechas:** guardar en UTC, renderizar en timezone del usuario.
- **State:** local y server state vía Server Components + Server Actions. Evitar stores globales (Zustand/Redux) hasta que exista necesidad real.
- **Errors:** mensajes al usuario nunca exponen stack trace ni detalles de Postgres. Loggear detalle server-side.
- **Formularios:** React Server Actions con `useFormState` + validación Zod compartida cliente/servidor.

## Fórmulas Financieras (fuente de verdad: docs/PRD.md §Business Logic)
Implementar en `src/lib/finance/` con tests unitarios antes de usar en UI:
- Ganancia Bruta, Margen Bruto, EBIT, Ganancia Neta, Capital de Trabajo
- Punto de Equilibrio, Burn Rate, Runway
- Forecasting determinista a 12 meses (promedios históricos + ajuste manual)

## Off-Limits (v1)
- Sincronización bancaria / APIs de bancos
- Pasarelas de pago
- IA/LLM (reservado para v2)
- App nativa iOS/Android — solo web responsiva
- Multi-idioma — solo español
- OAuth / SSO — solo email+password
- Conversión automática entre monedas — usuario elige una
- Roles multi-usuario / contador invitado
- Global state managers (Zustand, Redux) hasta justificación explícita
- Guardar montos como `float` — siempre `numeric` o `integer` centavos
- Lógica de negocio en componentes — vive en `src/lib/finance/`

## Referencias
- PRD completo: `docs/PRD.md`
- Rationale de stack + opciones rechazadas: `ARCHITECTURE.md`
- Planes de implementación por feature: `docs/plans/`
- Spikes de validación: `scripts/`
