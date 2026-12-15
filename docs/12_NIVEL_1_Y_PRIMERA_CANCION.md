# Nivel 1 completo y primera canción de verdad

Estado: 15/12/2026.

## Lecciones nuevas (Nivel 1)

| Orden | Lección | Pieza | Habilidades |
|---|---|---|---|
| 6 | Tu segundo acorde: La menor | «Luna de La» (original) | chord_Am |
| 7 | Cambia de Em a Am | «Dos caminos» (original) | chord_change_Em_Am |
| 8 | Rasgueo abajo-arriba | «Vaivén» (original) | strum_down_up |
| 9 | Tu primera canción de verdad | «Drunken Sailor» (tradicional) | first_song |

Truco pedagógico central: Am = la forma de Em bajada una cuerda + índice.

## Canción tradicional

- «Drunken Sailor»: saloma marinera anónima del siglo XIX, melodía y letra de dominio público.
  `rightsStatus: 'public_domain_verified'`. Arreglo, tablatura y adaptación de acordes propios.
- Arreglo simplificado en La menor con solo Am y Em: la armonía habitual usa G en el 2.º verso;
  se sustituye por Em (comparte Sol y Si). Se explica al alumno en la lección.
- Melodía transcrita de memoria a partir de la tradición oral; aproximada pero reconocible.

## Motor del reproductor

- Medios pulsos: rasgueos hacia arriba en el «y» (`direction: 'up'`, beat 0.5). El planificador
  programa todos los eventos que caen dentro de cada pulso con su desfase.
- «Ahora / Después» agrupa por pulso (p. ej. «Em ↓↑»).
- `Song.melody`: la app toca la melodía de fondo con una voz suave (distinta de la guitarra), con interruptor.
- `TabBar.lyric`: la letra del compás actual en grande y la siguiente debajo.
- Sigue siendo práctica guiada: no se evalúa por audio lo que toca el alumno.

## Pruebas

- `src/data/content.test.ts`: coherencia de lecciones, pasos, canciones, ruta en orden,
  acordes enseñados antes de cada canción, letra y melodía de la canción tradicional.
- Capturas revisadas: Vaivén (↓↑), Drunken Sailor con letra, lista de canciones, inicio.

## Pendiente

- Repaso y retos con lo aprendido (refuerzo / repetición espaciada).
- Más canciones tradicionales con Em y Am; después Nivel 2 (riffs) y Nivel 3 (E, A, D).
