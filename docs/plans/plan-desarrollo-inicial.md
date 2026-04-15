# Plan de Desarrollo Inicial - App Reloj Casio (React Native + Expo Go)

## 1. Objetivo del Producto

- [ ] Construir una app móvil en React Native (Expo Go) que emule la experiencia de un reloj Casio clásico (estética de pantalla interna + navegación tipo botones de reloj).
- [ ] Incluir funcionalidades base:
  - [ ] Hora actual en tiempo real
  - [ ] Alarma configurable
  - [ ] Cronómetro (inicio/pausa/reanudar/reset)
- [ ] Mantener una UI lo más fiel posible a la cara interna del reloj Casio de referencia.

## 2. Alcance Funcional (MVP)

- [ ] Modo `TIME`: mostrar hora, minutos, segundos y día de semana en formato 24h.
- [ ] Modo `ALARM`: ver estado de alarma (ON/OFF), configurar hora de alarma, activar/desactivar.
- [ ] Modo `CHRONO`: cronómetro con precisión visual (fracción redondeada para display).
- [ ] Simulación de botones físicos (Light, Mode, Start/Stop, Adjust).
- [ ] Tema visual inspirado en Casio: tipografía digital, bordes, marcos, indicadores y microtextos de carátula.
- [ ] Diseño responsive usable en orientación vertical y horizontal.

## 3. Supuestos Iniciales

- [ ] Plataforma objetivo inicial: Android/iOS mediante Expo Go (sin builds nativas personalizadas en la primera iteración).
- [ ] Persistencia local para configuración de alarma y preferencias visuales.
- [ ] Notificaciones locales para disparo de alarma (si permisos concedidos).
- [ ] No se contempla sincronización cloud en MVP.

## 4. Definiciones del PO (Incorporadas)

### 4.1 Criterios de aceptación definidos

- [ ] Fidelidad visual: se busca una réplica visual del estilo Casio (layout, colores y microtextos), no una reinterpretación libre.
- [ ] Layout responsive: la app debe verse y funcionar correctamente en vertical y horizontal, manteniendo proporciones utilizables.
- [ ] Botón `LIGHT`: aplicar cambio de paleta temporal durante 6 segundos.
- [ ] Cronómetro: mostrar fracción con redondeo visual (no centésimas reales exactas en pantalla).

### 4.2 Reglas de negocio cerradas para MVP

- [ ] Formato horario fijo en 24h (sin selector 12h/24h en MVP).
- [ ] Una sola alarma en MVP.
- [ ] Alarma con repetición diaria.
- [ ] Duración de alarma: hasta 1 minuto o hasta que el usuario la apague con botón.
- [ ] Sin función de `snooze` en MVP.

### 4.3 Alcance explícitamente fuera de MVP

- [ ] Manejo específico de cambio de día/mes/año durante cronómetro en ejecución.
- [ ] Manejo específico de cambio de zona horaria del dispositivo durante ejecución.
- [ ] Rehidratación robusta de cronómetro/temporizadores al volver de background.
- [ ] Comportamiento especializado para modo silencio/no molestar.
- [ ] Mitigación avanzada de deriva por throttling del JS thread.
- [ ] Flujo UX detallado para denegación de permisos de notificaciones.

### 4.4 Permisos y validaciones

- [ ] Solicitar permiso de notificaciones al guardar/activar la primera alarma.
- [ ] Validar entradas de alarma (hora/minuto en rango y formato válido).
- [ ] Cuando suene la alarma, activar vibración breve junto con sonido (si está habilitado en dispositivo).

## 5. Arquitectura Propuesta

- [ ] Stack base:
  - [ ] Expo (managed workflow)
  - [ ] React Native + TypeScript
  - [ ] Estado global ligero con Zustand (o Context API para MVP)
  - [ ] Persistencia local con AsyncStorage (y opción de migrar a SQLite)
  - [ ] Notificaciones: `expo-notifications`
- [ ] Diseño modular por dominio: `time`, `alarm`, `chrono`, `ui-theme`.
- [ ] Reloj lógico desacoplado de UI para facilitar testing unitario.

### 5.1 Referencia obligatoria de buenas practicas React Native

- [ ] Usar como referencia oficial del proyecto la skill `vercel-react-native-skills` ubicada en `.agents/skills/vercel-react-native-skills/SKILL.md`.
- [ ] Aplicar sus reglas en implementacion de UI, rendimiento, animaciones y estado, priorizando categorias criticas y altas.
- [ ] Prioridades minimas de cumplimiento para este MVP:
   - [ ] List Performance (CRITICAL): virtualizacion, memoizacion de items y estabilidad de callbacks.
   - [ ] Animation (HIGH): animar solo propiedades GPU-friendly (`transform`, `opacity`).
   - [ ] UI Patterns (HIGH): `Pressable` sobre `TouchableOpacity`, estilos con `StyleSheet.create`, uso correcto de safe areas.
   - [ ] State Management (MEDIUM): minimizar suscripciones y evitar renders innecesarios por tick.
- [ ] Incluir en PR checklist una validacion explicita de cumplimiento de esta skill para cada feature (`time`, `alarm`, `chrono`, `ui-theme`).

### Diagrama de módulos (Mermaid)

```mermaid
flowchart TD
  A[UI Casio Screen] --> B[State Store]
  B --> C[Time Service]
  B --> D[Alarm Service]
  B --> E[Chrono Service]
  D --> F[expo-notifications]
  B --> G[Storage Repository]
  G --> H[(AsyncStorage/SQLite)]
```

### Flujo de interacción de botones

```mermaid
stateDiagram-v2
  [*] --> TIME
  TIME --> ALARM: MODE
  ALARM --> CHRONO: MODE
  CHRONO --> TIME: MODE

  TIME --> LIGHT_ON: LIGHT
  ALARM --> LIGHT_ON: LIGHT
  CHRONO --> LIGHT_ON: LIGHT
  LIGHT_ON --> TIME: timeout
```

## 6. Modelo de Datos Inicial (si se usa SQLite)

```sql
-- Configuracion general de la app/reloj
CREATE TABLE IF NOT EXISTS app_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
   time_format TEXT NOT NULL DEFAULT '24h' CHECK (time_format IN ('24h')),
   light_duration_ms INTEGER NOT NULL DEFAULT 6000,
  sound_enabled INTEGER NOT NULL DEFAULT 1,
  vibration_enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- Alarmas (MVP puede usar solo 1 registro activo)
CREATE TABLE IF NOT EXISTS alarms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hour INTEGER NOT NULL CHECK (hour BETWEEN 0 AND 23),
  minute INTEGER NOT NULL CHECK (minute BETWEEN 0 AND 59),
  enabled INTEGER NOT NULL DEFAULT 0,
  repeat_daily INTEGER NOT NULL DEFAULT 1,
   duration_seconds INTEGER NOT NULL DEFAULT 60,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

## 7. Plan de Implementación por Fases (Verificables Manualmente)

## Fase 1: Inicialización del proyecto y base visual Casio

1. [x] Crear proyecto Expo con TypeScript y estructura modular.
   - Criterio de verificación: app corre en Expo Go mostrando pantalla inicial.
2. [x] Implementar layout base de carátula Casio (marco, display, labels decorativas).
   - Criterio de verificación: similitud visual básica con referencia en proporción y jerarquía.
3. [x] Definir sistema de temas (normal + light mode temporal).
   - Criterio de verificación: al pulsar botón `LIGHT`, cambia paleta y vuelve tras timeout.
4. [ ] Archivos a crear/modificar:
   - [x] `App.tsx`
   - [x] `src/ui/CasioFrame.tsx`
   - [x] `src/ui/CasioDisplay.tsx`
   - [x] `src/ui/CasioButtons.tsx`
   - [x] `src/theme/colors.ts`
   - [x] `src/theme/typography.ts`
   - [x] `src/theme/spacing.ts`
5. [x] Tests unitarios a implementar:
   - [x] Render de componentes base sin crash.
   - [x] Cambio de estado de iluminación (`LIGHT`) con temporizador.
6. [ ] Punto de verificación manual:
   - [x] Abrir en Expo Go, comparar captura con referencia y validar interacción de `LIGHT`.

## Fase 2: Modo Hora (TIME)

1. [x] Implementar servicio de tiempo en vivo desacoplado de la UI.
   - Criterio de verificación: actualización del display cada segundo sin congelamientos.
2. [x] Mostrar día de semana, hora, minutos y segundos en formato 24h.
   - Criterio de verificación: coincide con hora del sistema del dispositivo.
3. [x] Mantener configuración fija en 24h en toda la app.
   - Criterio de verificación: no existe flujo de cambio de formato y toda la UI usa 24h.
4. [x] Archivos a crear/modificar:
   - [x] `src/features/time/timeService.ts`
   - [x] `src/features/time/timeFormatter.ts`
   - [x] `src/features/time/TimeScreen.tsx`
   - [x] `src/store/useClockStore.ts`
   - [ ] `src/storage/settingsRepository.ts` (opcional, solo si se persisten otros ajustes)
5. [x] Tests unitarios a implementar:
   - [x] Formateo correcto en 24h.
   - [x] Cálculo correcto de día de semana.
   - [x] Consistencia de salida del formateador en valores límite (`00:00:00`, `23:59:59`).
6. [x] Punto de verificación manual:
   - [x] Validar exactitud de hora contra el sistema y formato fijo 24h.

## Fase 3: Modo Alarma (ALARM)

### Interaccion de botones definida para MVP

- [x] `MODE`: cambia entre modos (`TIME -> ALARM -> CHRONO -> TIME`). Si se pulsa durante edicion de alarma, cancela la edicion actual y sale del modo `ALARM` sin guardar borrador.
- [x] `ADJUST` en `ALARM`: entra a edicion y avanza por pasos `view -> editar hora -> editar minutos -> guardar y salir`.
- [x] `START/STOP` en `ALARM` sin editar: alterna estado `ON/OFF` de la alarma configurada.
- [x] `START/STOP` en `ALARM` editando: incrementa el campo activo con ciclo (`23 -> 00`, `59 -> 00`).
- [x] Cuando la alarma esta sonando: cualquier boton la apaga y consume esa pulsacion.
- [x] Solicitar permiso de notificaciones en el primer guardado o activacion de alarma, y exigir permiso concedido para dejarla en `ON`.

1. [x] Integrar `expo-notifications` y flujo de permisos.
   - Criterio de verificación: solicitud de permiso al crear/activar primera alarma.
2. [x] Implementar configuración de una única alarma (hora/minuto, ON/OFF).
   - Criterio de verificación: guardar y mostrar estado persistente.
3. [x] Programar notificación local diaria para hora objetivo.
   - Criterio de verificación: notificación dispara a la hora esperada.
4. [x] Implementar comportamiento de alarma sin `snooze` y con apagado manual.
   - Criterio de verificación: alarma se detiene por timeout (60s) o por acción del usuario.
5. [x] Archivos a crear/modificar:
   - [x] `src/features/alarm/alarmService.ts`
   - [x] `src/features/alarm/alarmScheduler.ts`
   - [x] `src/features/alarm/AlarmScreen.tsx`
   - [x] `src/features/alarm/alarmValidation.ts`
   - [x] `src/permissions/notificationPermission.ts`
   - [x] `src/navigation/modeStateMachine.ts` (adelantado para habilitar acceso real al modo `ALARM`)
   - [x] `src/store/useAppStore.ts` (estado de modo + alarma para MVP)
6. [x] Tests unitarios a implementar:
   - [x] Validación de hora/minuto.
   - [x] Cálculo de próximo disparo (hoy/mañana).
   - [x] Lógica de ON/OFF y reschedule diario.
   - [x] Lógica de timeout (60s) y apagado manual.
7. [x] Punto de verificación manual:
   - [x] Configurar alarma a +2 minutos y confirmar notificación en foreground/background en dispositivo real/dev build.
   - [x] Android: vibración + sonido TTS ('Alarma') confirmados funcionando.
   - [x] iOS: vibración + sonido TTS ('Alarma') implementado y testeado.
   - [x] Audio placeable en `App.tsx` líneas ~125-155 con `Speech.speak()` llamado cada 2.5s (modificable).

## Fase 4: Modo Cronómetro (CHRONO)

1. [x] Implementar motor de cronómetro basado en timestamps (evitar deriva por intervalos).
   - Criterio de verificación: precisión visual aceptable tras 5 minutos de ejecución continua.
2. [x] Controles Start/Stop/Resume/Reset.
   - Criterio de verificación: transiciones de estado correctas en cualquier orden válido.
3. [x] Mostrar minutos, segundos y fracción con redondeo visual.
   - Criterio de verificación: display consistente y legible.
4. [x] Archivos a crear/modificar:
   - [x] `src/features/chrono/chronoEngine.ts`
   - [x] `src/features/chrono/ChronoScreen.tsx`
   - [x] `src/features/chrono/chronoFormatter.ts`
   - [x] `src/store/useChronoStore.ts`
5. [x] Tests unitarios a implementar:
   - [x] Cómputo de elapsed time con pausas.
   - [x] Reset y reanudación.
   - [x] Formateo de salida.
6. [x] Punto de verificación manual:
   - [x] Ejecutar cronómetro, pausar/reanudar/resetear y comparar con reloj externo.

## Fase 5: Navegación por modos y fidelidad UI final

1. [x] Implementar máquina de estados para `MODE` (TIME -> ALARM -> CHRONO -> TIME).
   - Criterio de verificación: transición cíclica sin estados inválidos.
2. [x] Ajustar detalles visuales de fidelidad (bordes, etiquetas, espaciados, indicadores).
   - Criterio de verificación: checklist visual aprobada por PO.
3. [x] Optimizar responsive para distintos tamaños de pantalla.
   - Criterio de verificación: no clipping ni solapamientos en móviles pequeños/grandes.
4. [x] Archivos a crear/modificar:
   - [x] `src/navigation/modeStateMachine.ts`
   - [x] `src/ui/CasioIndicators.tsx`
   - [x] `src/ui/CasioShell.tsx`
   - [x] `src/styles/casioLayout.ts`
5. [x] Tests unitarios a implementar:
   - [x] Transiciones válidas de estados.
   - [x] Reacción a eventos de botones.
6. [ ] Punto de verificación manual:
   - [ ] Recorrer todos los modos usando solo botones simulados y validar UX tipo reloj.


## Fase 6: Tipografía Casio, Hardening, calidad y release

### 6.1 Tipografía Casio (Estilo Calculadora)

1. [x] Reemplazar tipografía con fuentes que emulen el estilo retro de un reloj/calculadora Casio clásica.
   - Criterio de verificación: números visibles más "digitales" y pesados, similares a pantalla de Casio.
2. [x] Cambios en `src/theme/typography.ts`:
   - [x] Ajustar `fontFamily` a `'Courier New'` en iOS y `'monospace'` en Android para consistencia cross-platform.
   - [x] Incrementar `fontWeight` en `displayLarge` a `900` para mayor impacto visual.
   - [x] Aumentar `letterSpacing` de 2 a 2.5 en números principales.
   - [x] Mejorar `letterSpacing` en `displaySmall` (1 → 1.2) y `microLabel` (0.6 → 0.8).
3. [x] Archivos a crear/modificar:
   - [x] `src/theme/typography.ts`
4. [ ] Punto de verificación manual:
   - [ ] Probar en dispositivo real (iOS y Android).
   - [ ] Comparar visualmente con referencia Casio.
   - [ ] Ajustar `letterSpacing` o `fontSize` si es necesario tras testing.

### 6.2 Hardening, calidad y release

1. [x] Mejorar manejo de errores y estados degradados dentro del alcance MVP.
   - Criterio de verificación: app estable en flujo principal y errores registrados en desarrollo.
2. [x] Incorporar logging estructurado y trazas de eventos clave.
   - Criterio de verificación: logs visibles en desarrollo con contexto suficiente.
3. [x] Ejecutar batería de pruebas unitarias e integración ligera.
   - Criterio de verificación: suite en verde.
4. [x] Preparar documentación final y release notes.
   - Criterio de verificación: documentación revisada y aprobada.
5. [x] Archivos a crear/modificar:
   - [x] `src/core/error/AppError.ts`
   - [x] `src/core/logging/logger.ts`
   - [x] `docs/rules/reglas-negocio.md`
   - [x] `docs/releases/release-notes-v0.1.0.md`
6. [x] Tests unitarios a implementar:
   - [x] Lógica de reintento/sincronización de alarma diaria.
   - [x] Estabilidad de máquina de estados ante secuencias rápidas de botones.
7. [ ] Punto de verificación manual:
   - [ ] Ejecutar checklist completo de flujo principal: TIME -> ALARM -> CHRONO -> TIME.

## 8. Documentación a Generar

- [ ] README.md del módulo (si no existe)
  - [ ] Descripción, stack, scripts, estructura y cómo correr en Expo Go.
- [x] Reglas de negocio documentadas
   - [x] Formato horario, reglas de alarma, prioridades de botones, comportamiento de luz.
- [ ] Variables de entorno nuevas
  - [ ] Definir si se usarán (ej: flags de logging, sonido, mock de notificaciones).
- [x] Release notes
   - [x] Cambios por versión, features, fixes, pendientes conocidos.

## 9. Variables de Entorno Propuestas

- [ ] `EXPO_PUBLIC_LOG_LEVEL=debug|info|warn|error`
- [ ] `EXPO_PUBLIC_ENABLE_ALARM_SOUND=true|false`
- [ ] `EXPO_PUBLIC_ENABLE_VIBRATION=true|false`
- [ ] `EXPO_PUBLIC_CHRONO_REFRESH_MS=16|33|100`
- [ ] `EXPO_PUBLIC_LIGHT_DURATION_MS=6000`

## 10. Consideraciones Técnicas

### 10.1 Impacto en performance

- [ ] Evitar re-render global por tick de reloj; actualizar solo subcomponentes necesarios.
- [ ] Cronómetro basado en diferencia de timestamps para minimizar drift.
- [ ] Memoización de componentes UI estáticos de carátula.

### 10.2 Estrategia de caché

- [ ] Configuración en AsyncStorage con carga al inicio (rehidratación temprana).
- [ ] Cachear assets visuales y fuentes para evitar parpadeos.
- [ ] Si se usa SQLite, mantener capa repository para permitir migraciones.

### 10.3 Manejo de errores

- [x] Captura de errores por dominio (`time`, `alarm`, `chrono`).
- [x] Fallback mínimo de logging cuando no hay permisos de notificaciones (sin UX avanzada en MVP).
- [x] Mensajes de error accionables para usuario y logs detallados para desarrollo.

### 10.4 Logs y observabilidad

- [x] Logger con niveles y contexto (`mode`, `action`, `timestamp`, `result`).
- [x] Eventos clave: cambio de modo, programación/cancelación de alarma, start/stop cronómetro.
- [ ] En desarrollo, salida por consola; en producción, opción de integración futura con servicio remoto.

## 11. Matriz de Riesgos

- [ ] Riesgo: deriva en precisión del cronómetro.
  - [ ] Mitigación: engine con timestamps + pruebas de precisión prolongadas.
- [ ] Riesgo: limitaciones de notificaciones en background según plataforma.
  - [ ] Mitigación: validar pronto en dispositivos reales Android/iOS.
- [ ] Riesgo: deuda visual por fidelidad alta del diseño.
  - [ ] Mitigación: checklist de fidelidad y revisiones incrementales por fase.

## 12. Definición de Done (DoD)

- [ ] Funcionalidades TIME, ALARM, CHRONO operativas en Expo Go.
- [ ] UI aprobada por PO según checklist de fidelidad visual.
- [ ] Pruebas unitarias críticas en verde.
- [ ] Documentación mínima completa (README, reglas de negocio, release notes).
- [ ] No existen errores bloqueantes en flujo principal.
