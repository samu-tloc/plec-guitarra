# Reto del día, micrófono sin amplificador y una app más viva

Estado: 15/12/2026. Petición de Samuel: reto diario, mejor escucha (sensible sin amplificador) y sensación de app «viva».

## Reto del día (`src/domain/gamification/challenge.ts`)

- Una propuesta corta con algo ya desbloqueado: tocar una pieza entera a cierta velocidad
  (Media la primera vez, Original después; sin guía sonora tras 3 veces) o repetir una lección.
- Determinista por fecha y **fijado** en `DayLog.challenge` al abrir la app ese día (no cambia aunque avances).
- Premio único al día: +10 fans y +10 púas (`DayLog.challengeDone`). Evento `challenge` en el aviso de recompensas.
- Se completa con una acción real (autoevaluación «la he tocado» a la velocidad pedida, o terminar la lección).
  No depende de que el micrófono «apruebe» la ejecución.
- Tarjeta «Reto de hoy» en Inicio y aviso en la ficha de la canción (la velocidad pedida viene preseleccionada).

## Micrófono

- Ajuste «¿Cómo suena tu guitarra?»: **Sin amplificador** (por defecto) / **Con amplificador**
  (`UserSettings.micMode`, opcional: copias antiguas siguen siendo válidas). En el panel del micrófono y en Ajustes.
- Cadena de análisis: paso alto 60 Hz → paso bajo 2,5 kHz → ganancia (×6 sin amplificador, ×1 con) → analizador.
- Sin amplificador: umbral −66 dBFS (tras la ganancia), margen sobre ruido 6 dB, confianza mínima 0,72 y
  4 lecturas coherentes para confirmar (una más que con amplificador, para compensar).
- Al cambiar de modo se invalida el ruido medido (depende de la ganancia).
- Tests: `micMode.test.ts` (cuerda muy suave detectada sin amplificador, silencio con amplificador, ruido no confirmado).
- **Sigue en Beta**: falta probarlo con la guitarra real de Samuel, con y sin amplificador.

## Una app más viva (sin decoración recargada)

- Entrada escalonada de los bloques de cada pantalla y de cada paso de lección.
- Plec habla: bocadillo con saludo según la hora (y aviso de reto nuevo); al tocarlo da consejos cortos y cambia de cara.
- Respuesta al pulsar (botones y tarjetas se hunden un poco), icono de la pestaña activa con «pop»,
  contadores de racha/púas que saltan al cambiar, barra de progreso animada, «¡Correcto!» con pop y respuesta incorrecta con sacudida.
- Todo se desactiva con «reducir movimiento» del sistema.
