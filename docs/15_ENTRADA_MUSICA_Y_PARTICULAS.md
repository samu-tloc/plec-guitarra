# Entrada animada, música de la app y partículas

Estado: 16/12/2026.

- **Entrada** (`src/components/intro/`): Plec cae al escenario verde, saltan chispas y aparece «Plec» con el lema.
  2,6 s, una vez por apertura, se salta con un toque. No aparece con «reducir movimiento» ni en pruebas automáticas.
- **Música** (`src/services/audio/appSound.ts`): marca sonora en la entrada y base de fondo suave.
  Solo suena con archivos reales listados en `public/sounds/sounds.json` con `source` y `license`
  (sin esos datos no suena). Se calla en las pantallas de práctica (lecciones, canciones, Entrenar),
  con fundido. Se apaga en Ajustes («Música de la app»), donde también salen los créditos.
  El navegador exige un toque antes de sonar; en la APK la entrada puede sonar directamente.
- **Música elegida** (decisión de Samuel 16/12: «música libre de derechos»): candidatas CC0 en OpenGameArt
  (Guitar riff 1-3 de Im ImIlIa, Cozy Puzzle Jingle de MintoDog, LaDaDa Guitar de Alex McCulloch).
  Pendiente de que Samuel las escuche y suba los archivos. Este entorno no puede descargar de opengameart.org.
- **Partículas** («partícula», no «psicóloga»): 7 púas, notas y puntos que suben muy despacio con opacidad 0,28,
  detrás del contenido; ocultas en práctica y con «reducir movimiento».
