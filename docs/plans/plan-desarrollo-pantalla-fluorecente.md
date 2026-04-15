thought
<channel|>```
# Plan de Desarrollo - Módulo "Avatar Virtual" (Integración Casio)

## 1. Objetivo del Producto

- [ ] Integrar un módulo de "Avatar Virtual" (estilo Tamagotchi) dentro de la aplicación de Reloj Casio existente.
- [ ] El módulo debe ser accesible a través del botón `MODE` del reloj (secuencia: `TIME` -> `ALARM` -> `CHRONO` -> `AVATAR` -> `TIME`).
- [ ] Utilizar la misma interfaz visual (carátula, marco y botones físicos) para mantener la inmersión.
- [ ] Implementar un sistema de necesidades que decaigan en segundo plano.

## 2. Alcance Funcional (Integración)

- [ ] **Integración de Modo:**
  - [ ] Añadir el estado `AVATAR` a la máquina de estados de navegación (`modeStateMachine.ts`).
  - [
Modificar el comportamiento del botón LIGHT para cambiar el color del display del reloj a verde fluorescente de forma temporal, manteniendo el resto de funcionalidades intactas.

---

## ⚠️ REGLAS ESTRICTAS PARA EL AGENT
- Solo modificar archivos explícitamente listados abajo.
- No modificar archivos no mencionados.
- No usar archivos abiertos como referencia principal.
- No refactorizar ni cambiar arquitectura existente.
- Si falta información, pedirla antes de modificar código.

---

## 📂 ARCHIVOS PERMITIDOS (SCOPE FIJO)

### src/ui/CasioDisplay.tsx
ÚNICO archivo permitido para cambios visuales del display.

### Handler del botón LIGHT (si existe)
Solo modificar lógica existente, NO crear nueva.

---

## 🧩 FASE 1: DISPLAY

### Archivo: src/ui/CasioDisplay.tsx

Tareas:
- Identificar estado actual del color del display
- Agregar estado booleano: lightMode
- Implementar lógica:

Si lightMode es true:
→ background = #39FF14

Si false:
→ mantener estado actual

---

## 🧩 FASE 2: BOTÓN LIGHT

- Al presionar LIGHT:
  - activar lightMode = true
- mantener timer de 6 segundos existente
- luego restaurar lightMode = false
- no modificar otras funciones

---

## 🧩 FASE 3: ESTADO GLOBAL (si aplica)

Si existe Zustand/Context:
- agregar lightMode
- agregar toggleLightMode()

---

## 🧪 FASE 4: VALIDACIÓN

- LIGHT activa verde fluorescente
- dura 6 segundos
- no rompe TIME / ALARM / CHRONO
- no afecta otros modos

---

## ❌ RESTRICCIONES
- No modificar archivos fuera del scope
- No refactorizar arquitectura
- No crear nuevos sistemas
- Solo implementar LIGHT feature

---

## ✅ DONE
- Cambio de color funciona
- Es temporal
- No hay side effects


