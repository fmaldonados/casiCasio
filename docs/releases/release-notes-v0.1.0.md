# Release Notes v0.1.0

Fecha: 2026-04-08

## Resumen
Primera version funcional del reloj Casio con modos TIME, ALARM y CHRONO, navegacion por botones y visual inspirada en Casio.

## Features
- Modo TIME en vivo con formato 24h.
- Modo ALARM con una alarma diaria y flujo de edicion por botones.
- Modo CHRONO con start/stop/resume/reset.
- Boton LIGHT con paleta temporal.
- Tipografia estilo calculadora retro para pantalla.

## Calidad y Hardening
- Manejo tipado de errores con AppError.
- Logger estructurado con niveles configurables por entorno.
- Reintento de sincronizacion de alarma diaria ante fallo transitorio.
- Cobertura de pruebas ampliada para robustez de secuencias rapidas en maquina de estados.

## Cambios tecnicos clave
- Nuevos archivos core:
  - src/core/error/AppError.ts
  - src/core/logging/logger.ts
- Integracion de logs en store principal y capa App.
- Documentacion de reglas de negocio y release.

## Conocido / Pendiente
- Validacion manual final en dispositivo real para tipografia y flujo completo TIME -> ALARM -> CHRONO -> TIME.
