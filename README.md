# Business Financer

Plataforma de inteligencia financiera para emprendedores: registra ingresos diarios y costos mensuales → obtén panel en tiempo real de rentabilidad, runway y alertas de liquidez.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind · Supabase (Postgres + Auth) · Recharts · Zod

Ver `ARCHITECTURE.md` para el rationale completo y opciones rechazadas.

## Setup

```bash
cp .env.example .env.local   # y llenar con valores reales de Supabase
npm install
npm run dev
```

Abre http://localhost:3000.

## Comandos
- `npm run dev` — servidor de desarrollo (Turbopack)
- `npm run build` — build de producción
- `npm run lint` — ESLint
- `npx tsc --noEmit` — type check

## Documentación
- `docs/PRD.md` — requisitos completos del producto
- `ARCHITECTURE.md` — decisiones de stack y arquitectura
- `CLAUDE.md` — instrucciones para desarrollo asistido por IA
- `docs/plans/` — planes de implementación por feature

## Estado
Phase 0 (Kickoff) completa. Siguiente paso: Phase 1 — Planning con `/writing-plans`.
