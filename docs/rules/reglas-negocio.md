# Reglas de Negocio - App Reloj Casio

## Tiempo
- Formato fijo de 24 horas en toda la app.
- En modo TIME se muestra dia, hora, minutos y segundos del sistema.

## Alarma
- Solo una alarma para MVP.
- La alarma repite diariamente.
- Activar alarma requiere permiso de notificaciones.
- Alarma activa dura hasta 60 segundos o hasta que el usuario pulse cualquier boton.
- No existe snooze en MVP.
- Si la sincronizacion diaria falla, se reintenta de forma automatica hasta 3 intentos.

## Cronometro
- Motor basado en timestamps para reducir deriva.
- Soporta start, stop, resume y reset.
- La fraccion visual se muestra con redondeo de display.

## Botones
- MODE: TIME -> ALARM -> CHRONO -> TIME.
- LIGHT: activa paleta temporal durante 6 segundos.
- En alarma sonando, cualquier boton la detiene y consume la pulsacion.

## Logging y errores
- Se registra cambio de modo, eventos de alarma y acciones clave.
- Errores se normalizan con codigo y mensaje para facilitar diagnostico.
