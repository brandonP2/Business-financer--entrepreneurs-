# PRD — Business Financer

## Problem
Los dueños de pequeños negocios (productos o servicios) llevan su contabilidad en hojas sueltas o Excel, sin cruzar ingresos contra costos fijos/variables. No saben su rentabilidad real, cuánto deberían apartar para impuestos, ni cuántos meses de vida le quedan al negocio. Resultado: deciden a ciegas, se quedan sin liquidez y colapsan sin ver venir el problema.

## Users
**Primario:** Dueño de negocio / administrador de pyme que registra datos financieros y toma decisiones estratégicas. Sin equipo contable dedicado.

## Value Proposition
Un dueño de negocio registra ingresos diarios y costos mensuales → obtiene un panel en tiempo real con rentabilidad, runway y alertas de liquidez que puede usar para decidir si sobrevive, escala o ajusta.

## Core Features (MVP)
1. **Ingreso híbrido de datos** — diario (ventas, COGS, gastos variables) y mensual (fijos, activos, pasivos), con recordatorio de conciliación semanal.
2. **Dashboard de rentabilidad** — Ganancia Bruta, Margen Bruto, EBIT, Ganancia Neta, Capital de Trabajo y Punto de Equilibrio calculados automáticamente.
3. **Herramientas de flujo de efectivo** — Calculadora 50/30/20, Tax Pot configurable (sugerencia 20–30%), Termómetro de Emergencia (3–6 meses OpEx), Burn Rate y Runway.
4. **Pronóstico determinista a 12 meses** — proyección basada en promedios históricos con ajuste manual por mes para estacionalidad.
5. **Multi-moneda seleccionable** — GTQ (Q), USD ($), EUR (€) por cuenta de usuario.

## Out of Scope (v1)
- Sincronización bancaria automática / APIs bancarias.
- Procesamiento de pagos o pasarelas.
- IA/LLM para narrativa, recomendaciones o categorización automática (v2).
- App nativa iOS/Android (solo web responsiva).
- Multi-idioma (solo español).
- Exportación a Excel/PDF (v2).
- Roles multi-usuario por empresa / contador invitado (v2).
- OAuth / SSO (solo email+password).
- Residencia geográfica específica de datos.

## Success Criteria
- Un usuario nuevo registra una semana de datos y ve su dashboard completo en < 10 min.
- Las métricas del dashboard coinciden al centavo con cálculo manual sobre los mismos inputs.
- Un usuario puede cambiar su Tax Pot % y ver el impacto reflejado inmediatamente.
- El runway se recalcula cada vez que cambia el saldo de efectivo o los OpEx mensuales.

## Non-Functional Requirements
- **Performance:** dashboard debe renderizar en < 1s sobre ~12 meses de datos. Entrada de datos optimizada para móvil (formularios de una mano).
- **Scale:** beta cerrada, < 35 usuarios activos en el primer año. Cada usuario ~5k–20k registros acumulados a 12 meses.
- **Platform:** aplicación web responsiva. Optimizada para móvil (entrada diaria rápida) y desktop (análisis en dashboard).
- **Data:** datos financieros por usuario con aislamiento estricto (multi-tenant). Sin requisitos de residencia geográfica. Retención indefinida mientras la cuenta esté activa.
- **Auth:** email + password. Sin OAuth, sin SSO, sin MFA en v1.
- **Integrations:** ninguna externa en v1 (sin bancos, sin pagos, sin LLM).
- **Budget:** hobby — objetivo < $20/mes infra total.
- **i18n:** solo español. Multi-moneda (GTQ, USD, EUR) configurable por usuario, no conversión automática entre ellas.

## Business Logic (fórmulas exactas)
- Ganancia Bruta = Ingresos Totales − COGS
- Margen Bruto = (Ganancia Bruta / Ingresos Totales) × 100
- EBIT = Ganancia Bruta − (Gastos Operativos Fijos + Variables)
- Ganancia Neta = EBIT − Impuestos − Intereses de deudas
- Capital de Trabajo = Activos Circulantes − Pasivos Circulantes
- Punto de Equilibrio = Costos Fijos / Margen Bruto (decimal)
- Burn Rate = promedio mensual de (OpEx + COGS − Ingresos) cuando es negativo
- Runway = Efectivo disponible / Burn Rate mensual

## Constraints
- Sin timeline duro — calidad sobre velocidad.
- Sin equipo — dev individual.
- Presupuesto hobby limita opciones de hosting y DB gestionadas.
- Stack elegido debe permitir migración a V2 (IA/LLM, exportes, roles) sin rewrite.
