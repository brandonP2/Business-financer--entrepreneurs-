# Documento de Requisitos del Producto (PRD): Plataforma de Inteligencia Financiera para Emprendedores

## 1. Visión General del Producto (Introduction & Problem Statement)
Un software financiero universal (aplicable a empresas de productos o servicios) diseñado para ayudar a los dueños de negocios a gestionar su flujo de caja, calcular su rentabilidad real y proyectar su supervivencia financiera. A diferencia de un simple registro de ventas, este software cruza ingresos diarios con costos fijos y variables para generar alertas visuales sobre impuestos, reservas de emergencia y la "pista de aterrizaje" (tiempo de vida) del negocio.

Este documento está estructurado siguiendo las mejores prácticas de 2026 para el desarrollo asistido por IA, separando claramente el "qué" se va a construir en este PRD, y dejando el "cómo" (las decisiones tecnológicas) para un archivo de reglas posterior.

## 2. Roles de Usuario
*   **Dueño de Negocio / Administrador:** El usuario principal que registra los datos financieros, revisa los paneles de control (dashboards) y utiliza las herramientas de pronóstico para tomar decisiones estratégicas.

## 3. Historias de Usuario y Criterios de Aceptación (User Stories & Acceptance Criteria)
Para asegurar que la IA genere el código correctamente, los requisitos se dividen en historias de usuario atómicas con criterios de aceptación explícitos.

**Módulo 1: Ingreso de Datos Híbrido**
*   *Como dueño de negocio, quiero ingresar datos dinámicos diariamente y costos estáticos mensualmente para mantener mi contabilidad actualizada de forma realista.*
    *   **Criterio de Aceptación:** La interfaz debe tener una sección de ingreso "Diario" (Ventas/Ingresos, Costo de Bienes Vendidos - COGS, Gastos Operativos Variables).
    *   **Criterio de Aceptación:** La interfaz debe tener una sección de ingreso "Mensual" (Gastos Operativos Fijos, Activos, Pasivos).
    *   **Criterio de Aceptación:** El sistema debe emitir una notificación recomendando una "Conciliación Semanal" al final de cada semana para evitar fugas de efectivo.

**Módulo 2: Panel de Control de Rentabilidad (Dashboard)**
*   *Como dueño de negocio, quiero ver mis métricas de ganancias calculadas automáticamente para conocer la salud real de mi empresa.*
    *   **Criterio de Aceptación:** El dashboard principal debe mostrar tarjetas visuales con: Ganancia Bruta, Margen Bruto, EBIT (Ganancia Operativa), Ganancia Neta y Capital de Trabajo.
    *   **Criterio de Aceptación:** Debe incluir un módulo de "Punto de Equilibrio" que muestre el volumen exacto de ventas necesario para que los ingresos totales igualen a los costos totales.

**Módulo 3: Herramientas Visuales de Flujo de Efectivo**
*   *Como dueño de negocio, quiero herramientas visuales que protejan mi liquidez y distribuyan mis ingresos estratégicamente.*
    *   **Criterio de Aceptación:** Implementar una "Calculadora 50/30/20" que grafique y asigne el presupuesto: 50% a gastos esenciales, 30% a crecimiento y 20% a reservas.
    *   **Criterio de Aceptación:** Implementar un "Aislamiento de Impuestos" (Tax Pot) donde **el usuario pueda configurar manualmente el porcentaje** que desea deducir de cada ingreso. La interfaz debe mostrar por defecto una recomendación sugerida de separar entre el **20% y el 30%** para educar al usuario sobre las mejores prácticas tributarias.
    *   **Criterio de Aceptación:** Implementar un "Termómetro de Emergencia" que compare los ahorros líquidos contra los gastos operativos (OpEx) mensuales, marcando el estado como "Seguro" cuando el fondo cubra entre 3 y 6 meses de operaciones.
    *   **Criterio de Aceptación:** Mostrar el "Burn Rate" (consumo de efectivo mensual) y el "Runway" (meses restantes de supervivencia) basados en el efectivo actual.

**Módulo 4: Pronósticos (Forecasting)**
*   *Como dueño de negocio, quiero utilizar mis datos históricos para proyectar mi flujo de caja y anticipar problemas de liquidez.*
    *   **Criterio de Aceptación:** El sistema debe generar una proyección de flujo de caja y ventas a 12 meses basada en promedios históricos.
    *   **Criterio de Aceptación:** El usuario debe poder ajustar manualmente estimaciones de meses futuros para reflejar estacionalidades.

## 4. Lógica de Negocio y Fórmulas (Business Logic)
El motor del software debe procesar los datos de entrada a través de estas fórmulas exactas:
*   **Ganancia Bruta** = `Ingresos Totales - COGS`.
*   **Margen Bruto** = `(Ganancia Bruta / Ingresos Totales) * 100`.
*   **Ganancia Operativa (EBIT)** = `Ganancia Bruta - Gastos Operativos Totales (Fijos + Variables)`.
*   **Ganancia Neta** = `EBIT - Impuestos - Intereses de deudas`.
*   **Capital de Trabajo** = `Activos Circulantes - Pasivos Circulantes`.
*   **Punto de Equilibrio** = `Costos Fijos / Margen Bruto (expresado en decimales)`.

## 5. Restricciones Técnicas y Preferencias (Technical Constraints)
*   **Agnóstico de Tecnología (Fase de Diseño):** Las tecnologías específicas (lenguajes de programación, frameworks) no se definen en este PRD. Estas reglas de implementación se detallarán posteriormente en un archivo `CLAUDE.md` o `.cursorrules` para que la IA aplique los estándares arquitectónicos adecuados sin ensuciar los requisitos del producto.
*   **Plataforma:** Aplicación web responsiva, optimizada para ingreso rápido desde dispositivos móviles.
*   **Arquitectura de Datos:** Aislamiento de datos por usuario (multi-tenant) garantizando la privacidad financiera.

## 6. Fuera de Alcance (Out of Scope)
Se excluyen explícitamente estas funciones en la Fase 1 para prevenir que la IA programe características no deseadas:
*   **Sincronización Bancaria Automática:** El ingreso de datos (ventas y gastos) será estrictamente manual en esta primera fase para validar el Producto Mínimo Viable (MVP). No se desarrollarán conexiones API con bancos.
*   Procesamiento nativo de tarjetas de crédito o pasarelas de pago dentro del software.