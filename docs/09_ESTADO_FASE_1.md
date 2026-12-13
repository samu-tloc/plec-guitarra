# 09 — Estado de la Fase 1

Fecha: 13/12/2026. Versión 0.1.

## Qué funciona (y cómo se ha comprobado)

| Área | Qué hay | Cómo se comprobó |
|---|---|---|
| Base | React 19.3 + TypeScript 6.0 + Vite 8.4, rutas, diseño móvil con barra inferior y lateral en escritorio | Build sin errores, tipos y lint sin errores |
| Marca | Nombre «Squier», lema y nombre de la mascota en `src/config/brand.ts` (también genera el título y el manifest) | Revisión de código |
| Mascota | «Plec», púa original en SVG con 5 expresiones (contento, concentrado, sorprendido, cansado, celebrando), parpadeo, rebote, salto y squash-and-stretch; respeta «reducir movimiento» | Capturas en Chrome móvil |
| Bienvenida | 7 pasos del documento 03 y salto directo a la lección 1 | Prueba de pantallas (Vitest) y Chrome |
| Inicio | Saludo, objetivo diario (anillo), racha, XP, «Continuar», práctica recomendada, última pieza, ruta visual por niveles | Pruebas + capturas |
| Lecciones | Motor con 7 tipos de paso (explicación, pregunta, afinador, notas por micrófono, ritmo con metrónomo, forma de acorde, pieza). 5 lecciones reales | Prueba del flujo completo |
| Piezas | 3 composiciones originales con tablatura que avanza con el metrónomo, cuenta de entrada, 3 velocidades y guía sonora sintetizada | Capturas en Chrome |
| Acordes | Em, Am, E, A, D, C, G con diagrama accesible, digitación, nombre doble y sonido sintetizado | Pruebas unitarias |
| Metrónomo | 40–220 BPM, compás 2/3/4/6, acento, marcar tempo tocando, planificación sobre el reloj de audio | Pruebas unitarias del planificador + Chrome |
| Micrófono | Permiso explícito; estados: no soportado, sin pedir, pidiendo, denegado, sin dispositivo, error, escuchando; nivel de entrada; medición del ruido de la sala; latencia estimada | Chrome con micrófono simulado |
| Afinador | Detecta la cuerda al aire más cercana, desviación en cents, flecha, «grave/aguda»; marca la cuerda como afinada solo tras 0,7 s dentro de ±5 cents | Chrome con micrófono simulado |
| Notas sueltas | Detector libre y ejercicios de lección que avanzan solo si el micrófono reconoce la nota (±50 cents) | Chrome: la lección 1 marcó «Verificada por audio» |
| Prueba de audio | Prueba guiada con la guitarra real (silencio + 6 cuerdas), guarda solo números | Chrome con micrófono simulado: 6/6 cuerdas, 0 cents, ~1 s por cuerda |
| Progreso | XP (una vez por lección), racha con fecha local, objetivo diario, calendario de 14 días, habilidades en 3 estados | 9 pruebas de reglas, incluidas medianoche, cambio de año y de hora |
| Datos | IndexedDB; exportar copia JSON, restaurar con validación, borrar todo con confirmación | Pruebas de repositorios y copias |

Resultado de las pruebas: **52 pruebas unitarias y de pantallas** y **8 pruebas en Chrome** (móvil y escritorio), todas en verde. Build de producción: 442 KB de JavaScript (138 KB comprimido).

## Qué NO está comprobado todavía

- **Con tu guitarra real.** Desde la nube no puedo tocar una guitarra. El detector se ha probado con cuerdas sintetizadas (algoritmo Karplus-Strong) y con un micrófono simulado en Chrome. Una guitarra real tiene más ruido, armónicos y cuerdas algo desafinadas. Por eso el audio aparece como **Beta** hasta que superes la prueba guiada.
- **En un móvil real** (solo en el simulador de Chrome). Para usarla en el móvil hará falta la Fase 8 (publicarla en una dirección https).
- **Safari y Firefox**: no probados.

## Prueba con tu guitarra (10 minutos)

1. Abre la app (ver `COMO_EMPEZAR.md`) y afina con un afinador que conozcas o con el de la app.
2. Ve a **Entrenar → Prueba de audio**. Elige cómo te escucha la app:
   - *Micro del ordenador*: guitarra sin enchufar, cerca del portátil. Una eléctrica sin amplificar suena muy flojo: acércala bien.
   - *Ampli + micro*: amplificador a volumen bajo, sonido limpio (sin distorsión).
3. Pulsa «Activar micrófono» → «Empezar la prueba». Quédate en silencio 2 segundos y luego toca cada cuerda al aire cuando te lo pida.
4. Mándame una captura de la tabla de resultados (o cópiala). Con eso ajusto el detector.
5. Repite si puedes con el otro montaje (con y sin amplificador) y, si quieres, con distorsión: espero que con distorsión funcione peor.

También es útil: **Entrenar → Detector de notas**, tocar algunas notas pisadas (por ejemplo, traste 3 de la 6.ª = Sol) y decirme si alguna sale mal o en otra octava.

## Límites conocidos

- Escucha **una nota cada vez**. Con acordes dice «no estoy seguro» (es lo correcto).
- Puede confundir la octava con algunos armónicos; la app lo detecta y lo avisa, sin darlo por bueno.
- Si dos notas seguidas de un ejercicio fueran la misma, la segunda podría darse por buena sin volver a pulsar la cuerda (hace falta detectar ataques: Fase 2). Las lecciones actuales no tienen ese caso.
- Ritmos, rasgueos, acordes y piezas son **práctica guiada**: la app marca el tempo y lo dice claramente, pero no evalúa. Esas habilidades llegan como mucho a «Practicada (sin evaluar)».
- Con micrófono de portátil, la latencia estimada ronda 50–100 ms.
- Los sonidos de referencia son sintetizados, no grabaciones de guitarra.
- Contenido: 5 lecciones y 3 piezas (el MVP pide 10 y 5: Fase 3).
- No hay todavía: biblioteca privada de canciones conocidas, monedas y accesorios de la mascota, insignias, repasos espaciados, instalación como app (PWA completa).

## Decisiones tomadas en esta fase

- TypeScript 6.0 en vez de 7.0: la 7.0 aún no es compatible con el linter.
- Detector YIN propio (sin dependencias), con confianza = periodicidad de la señal.
- Umbrales: confianza mínima 0,80; ruido por debajo de 0,50; 3 lecturas coherentes (±40 cents) para confirmar una nota; señal mínima −60 dBFS o 10 dB sobre el ruido medido.
- Racha: una lección completada o 3 minutos de práctica activa en el día. La práctica libre cuenta como máximo 60 min/día.
- Repetir una lección no da XP.
- Las rutas usan `#` en la dirección (`/#/canciones`) para funcionar en cualquier alojamiento sin configuración.
- Git: la carpeta no tenía repositorio y `CLAUDE.md` pide commits solo con tu autorización; no he creado ninguno.

## Archivos principales

- `src/config/brand.ts` — nombre visible y aviso de marca.
- `src/domain/` — reglas musicales y de progreso (sin interfaz).
- `src/data/` — lecciones, piezas, acordes y glosario.
- `src/services/audio/` — metrónomo, sonidos, micrófono y detector (`pitch/yin.ts`, `pitch/tracker.ts`).
- `src/services/storage/` — repositorios IndexedDB y copias de seguridad.
- `src/features/` — pantallas.
- `tests/e2e/` — pruebas en Chrome; `scripts/make-test-audio.ts` genera el audio sintético de prueba.
