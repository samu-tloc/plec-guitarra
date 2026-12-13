# Estado · Rediseño visual y «Tu gira» (13/12/2026)

## Qué ha cambiado

**Cosas que Samuel pidió tras probar la Fase 1:**

- **La tablatura se desplaza sola** con el metrónomo. El tiempo actual queda a un tercio del ancho.
- Encima de la tablatura hay un panel grande **«Ahora / Después»**. Antes de empezar dice «Empiezas con» y durante la cuenta atrás muestra los números.
- **Nueva identidad visual**: la propuesta 3, aprobada.
  - Colores: papel crema (#f3ead6), verde escenario (#0f3527), latón (#c99a3b) y rojo (#c8462a).
  - Tarjetas lisas, sin texturas.
  - Letras libres (licencia OFL) incluidas dentro de la app:
    - Fraunces para los títulos;
    - Barlow Condensed para las etiquetas;
    - Atkinson Hyperlegible para el texto.
  - Los emojis se han sustituido por iconos SVG propios (`src/components/ui/Icon.tsx`).
- **Plec nuevo**: estilo «boceto vivo» (T3) con los ojos de punto de la T1.
  - Tiene seis expresiones: contento, celebrando, concentrado, ups/fallo, sorprendido y echándote de menos.
  - Lleva cuatro accesorios: gafas, pañuelo, sombrero y cascos.
  - Tiene animaciones CSS: respira, parpadea, saluda, salta, asiente y da un respingo. Todas se respetan con «reducir movimiento».
  - El trazo tembloroso se calcula una vez en el código (`wobble.ts`), no con un filtro SVG, para que no gaste batería al animarse.
- **«Tu gira»**: una gamificación con sentido (`src/domain/gamification/tour.ts`, reglas en `rules.ts`).
  - **Fans** (antes «XP») te llevan de local en local: El garaje (0) → Bar del barrio (40) → Sala pequeña (100) → Festival local (250) → Gran escenario (500).
  - Cada local regala un accesorio de Plec.
  - **Púas**, la moneda para la tienda de Plec, se ganan así:
    - +10 por cada lección nueva;
    - +3 por repaso y +2 por pieza tocada entera, con un máximo de 15 al día por repasos y piezas;
    - +5 por cumplir el objetivo diario;
    - extra por racha: 3 días +15, 7 días +30, 14 días +60, 30 días +120.
  - Cumplir el objetivo diario también da +5 fans.
  - Solo se premia la práctica hecha. Nada se da por acertado sin evidencia de audio.
- **Pantallas nuevas o rehechas**:
  - Inicio: ensayo de hoy, botón «Seguir la gira», próximo local y ruta.
  - Fin de lección: fans, púas, racha y lo desbloqueado.
  - Pantalla **Plec**: accesorios, tienda y cómo funciona la gira.
  - Ajustes, ahora con el icono de engranaje.
  - Aviso de recompensas nuevas.

## Tu progreso se conserva

- `SCHEMA_VERSION` pasa de 1 a 2. La base de datos IndexedDB no cambia de estructura: el progreso antiguo se migra al leerlo (`src/services/storage/migrate.ts`).
- Se conservan las lecciones, las habilidades, los fans (XP), la racha, los días y las piezas.
- Se añaden púas con crédito retroactivo: 10 por cada lección hecha más los hitos de racha ya alcanzados.
- Al abrir la app se entregan los locales y los regalos que ya te correspondían.
- Las copias de seguridad de la versión anterior se pueden restaurar. Las de una versión futura se rechazan.

**Cómo se ha comprobado:**

- `src/services/storage/migrate.test.ts` crea una base de datos tal como la dejó la Fase 1 y la lee con la versión nueva.
- Un navegador real (Chrome) se cargó con datos v1. Al abrir la app aparecieron 55 fans, 40 púas, el Bar del barrio alcanzado y las gafas regaladas.

## Comprobaciones

| Comprobación | Resultado |
|---|---|
| tsc -b | sin errores |
| eslint | sin avisos |
| Vitest | 64/64 |
| Playwright (móvil y escritorio, Chrome) | 8 pasan y 2 se omiten (las pruebas de micrófono simulado van solo en un perfil) |

Playwright cubre que todas las pantallas cargan, que todos los botones tienen nombre y que no hay errores en la página. Al lanzar las pruebas en paralelo apareció un fallo real, que ya está corregido: la app recargaba los datos en cada render.

**Sin verificar:**

- Guitarra real (sigue pendiente la «Prueba de audio» de Samuel).
- Safari, Firefox y móvil físico.

## Nuevas dependencias

- `@fontsource-variable/fraunces`, `@fontsource/barlow-condensed` y `@fontsource/atkinson-hyperlegible`. Son las tipografías empaquetadas en la app, sin cargar nada de Internet.
- El lanzador `Abrir Squier.command` vuelve a ejecutar `npm install` cuando detecta una actualización.

## Pendiente o ideas

- Retoques visuales que pida Samuel.
- Fondo o escenario distinto en cada local.
- Animación al llegar a un local.
- Más accesorios.
