# Escucha de rasgueos (Beta), pantalla encendida y leyenda de dedos

Estado: 16/12/2026. Peticiones de Samuel tras probar la APK.

## Pantalla encendida
- `src/services/platform/keepAwake.ts`: en lecciones, fichas de canción y ejercicios de Entrenar la pantalla no se apaga.
  APK: plugin `@capacitor-community/keep-awake` (FLAG_KEEP_SCREEN_ON). Web: Screen Wake Lock si existe.

## Leyenda de dedos
- Debajo de cada diagrama: «2 medio · 3 anular» (1 índice, 2 medio, 3 anular, 4 meñique).

## Escucha de rasgueos (Beta) en los ejercicios de ritmo
- Interruptor «Escuchar mis rasgueos» en el paso de ritmo (p. ej. «Em a tempo»).
- Detección por energía en la banda 0,8–2 kHz (golpe de púa); el clic del metrónomo pasa a ~5 kHz
  y queda fuera de esa banda. Durante la cuenta de entrada (sin tocar) se mide cuánto se oye el clic
  y el umbral sube por encima.
- Evaluación: se estima el retardo sistemático (mediana) y cada pulso cuenta si hay un golpe a ±120 ms.
  Se cuentan también los golpes de más. Resultado por pulso (verde/rojo) y consejo.
- Qué NO evalúa todavía: qué acorde suena ni cuerdas apagadas (siguiente paso: reconocimiento de acordes por cromagrama).
- El paso sigue contando como «practicado», no «verificado por audio», hasta validar con la guitarra real.
- Pruebas: `rhythm/onsets.test.ts` (detector, umbral tras la cuenta, evaluación) y prueba manual con
  micrófono simulado: rasgueos sintéticos 15/16 a tiempo; ruido de fondo 0 rasgueos oídos.
