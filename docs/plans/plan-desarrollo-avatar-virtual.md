# Plan de Desarrollo - Módulo "Avatar Virtual" (Integración Casio)

## 1. Objetivo del Producto

- [ ] Integrar un módulo de "Avatar Virtual" (estilo Tamagotchi) dentro de la aplicación de Reloj Casio existente.
- [ ] El módulo debe ser accesible a través del botón `MODE` del reloj (secuencia: `TIME` -> `ALARM` -> `CHRONO` -> `AVATAR` -> `TIME`).
- [ ] Utilizar la misma interfaz visual (carátula, marco y botones físicos) para mantener la inmersión.
- [ ] Implementar un sistema de necesidades que decaigan en segundo plano.

## 2. Alcance Funcional (Integración)

- [ ] **Integración de Modo:**
  - [ ] Añadir el estado `AVATAR` a la máquina de estados de navegación (`modeStateMachine.ts`).
  - [ ] El botón `MODE` debe rotar ahora por 4 estados en lugar de 3.
- [ ] **Sistema de Vitalidad (dentro del Display Casio):**
  - [ ] `Hunger` (Hambre): Barra de progreso o icono digital.
  - [ ] `Energy` (Energía): Barra de progreso o icono digital.
  - [ ] `Happiness` (Felicidad): Barra de progreso o icono digital.
- [ ] **Interacciones (Reutilizando Botones del Reloj):**
  - [ ] `START/STOP`: Actúa como `FEED` (Alimentar).
  - [ ] `ADJUST`: Entra en modo edición de interacción o selección de acción.
  / [ ] `LIGHT`: Efecto visual de "iluminación" del avatar.
  - [ ] (Opcional) Uso de `MODE` para rotar entre acciones internas del avatar.
- [ ] **Persistencia:**
  - [ ] Integrar los stats del avatar en el `useAppStore` o un nuevo `useAvatarStore` persistido con `AsyncStorage`.

## 3. Arquitectura de Integración

- [ ] **Estado Global:** Extender el Store actual para incluir el `last_active_timestamp` del avatar.
- [ ] **Engine de Decaimiento:** Un servicio que se ejecute al abrir la app para calcular cuánto tiempo pasó desde la última vez que el "Reloj" estuvo abierto y restar puntos a los stats.
- [ ] **UI Modular:**
  - [ ] `src/features/avatar/AvatarScreen.tsx`: Nueva pantalla que se renderiza cuando el modo es `AVATAR`.
  - [ ] `src/features/avatar/AvatarEngine.ts`: Lógica de cálculo de hambre/energía.
  - [ ] `src/ui/CasioDisplay.tsx`: Adaptar el display para mostrar barras de progreso tipo LCD de Casio.

## 4. Plan de Implementación por Fases

### Fase 1: Extensión de la Máquina de Estados
1. [ ] Modificar `src/navigation/modeStateMachine.ts` para incluir el nuevo estado `AVATAR`.
2. [ ] Actualizar la lógica de transición en `App.tsx` o el controlador de botones para que el ciclo sea `TIME -> ALARM -> CHRONO -> AVATAR -> TIME`.
3. [ ] **Criterio de verificación:** Al presionar `MODE` repetidamente, el reloj llega a una pantalla nueva (aunque esté vacía).

### Fase 2: Implementación del Motor de Vida (Background Logic)
1. [ ] Crear `src/features/avatar/avatarStore.ts` con los stats iniciales.
2. [ ] Implementar la lógica de "Rehidratación": Al iniciar la app, calcular `ahora - ultima_vez_abierto` y reducir los stats.
3. [ ] **Criterio de verificación:** Si cierro la app y vuelvo en 5 minutos, los stats han bajado.

### Fase 3: UI de Avatar (Estilo LCD Retro)
1. [ ] Crear `src/features/avatar/AvatarScreen.tsx`.
2. [ ] Diseñar la visualización de los stats usando la tipografía `monospace` y elementos gráficos que parezcan píxeles de una pantalla LCD (usando caracteres o assets simples).
3. [ ] Mapear los botones físicos del reloj (`START/STOP`, `ADJUST`) a las acciones del avatar (`FEED`, `PLAY`).
4. [ ] **Criterio de verificación:** Ver el avatar con sus barras de progreso dentro de la carátula del Casio.

### Fase 4: Pulido y Notificaciones
1. [ ] Añadir `expo-notifications` para alertar cuando un stat es crítico.
2. [ ] Implementar el cambio de "sprite" (ej: de un emoji o icono simple a uno triste) según el estado de salud.
3. [ ] **Criterio de verificación:** Recibir una notificación de "El avatar tiene hambre".

## 5. Reglas de Negocio (Integradas)
- [ ] No se pueden usar pantallas nuevas fuera de la carátula `CasioFrame`.
- [ ] El sistema de alimentación no debe afectar la funcionalidad del reloj en los otros modos.
- [ ] El decaimiento de los stats debe ser sutil para no frustrar al usuario.