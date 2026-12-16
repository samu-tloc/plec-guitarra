# Entrada animada, música de la app y partículas

Estado: 16/12/2026.

- **Entrada** (`src/components/intro/`): Plec cae al escenario verde, saltan chispas y aparece «Plec» con el lema.
  2,6 s, una vez por apertura, se salta con un toque. No aparece con «reducir movimiento» ni en pruebas automáticas.
- **Música** (`src/services/audio/appSound.ts`): marca sonora en la entrada y base de fondo suave.
  Solo suena con archivos reales listados en `public/sounds/sounds.json` con `source` y `license`
  (sin esos datos no suena). Se calla en las pantallas de práctica (lecciones, canciones, Entrenar),
  con fundido. Se apaga en Ajustes («Música de la app»), donde también salen los créditos.
  El navegador exige un toque antes de sonar; en la APK la entrada puede sonar directamente.
- **Música elegida** (Samuel, 16/12): fondo = «Calm Loop» de wipics (OpenGameArt, CC0, dominio público),
  `public/sounds/fondo-calm-loop.mp3`, 19 s. Suena en bucle sin corte con Web Audio (se salta el silencio de
  relleno del mp3, ~0,13 s al final) a volumen 0,12 (bajado el 16/12 a petición de Samuel) con fundido de 1,2 s.
- **Riff de entrada** (provisional): composición original de unos 5 s (power chords de Mi, escala pentatónica
  de Mi menor, bend Re→Mi y acorde Em final), sintetizada por ordenador (`marca-plec-riff.mp3`). Samuel lo
  grabará con su guitarra cuando sepa tocarlo. La animación sigue en ~2,6 s (pidió unos 3 s): el riff termina
  de sonar con la app ya abierta y la base de fondo espera a que acabe para entrar.
- Si el riff de entrada ha podido sonar sin toque (APK), el fondo arranca solo al acabar el riff. En el navegador
  hace falta un primer toque (también vale en la bienvenida).
- **Partículas** («partícula», no «psicóloga»): 7 púas, notas y puntos que suben muy despacio con opacidad 0,28,
  detrás del contenido; ocultas en práctica y con «reducir movimiento».
