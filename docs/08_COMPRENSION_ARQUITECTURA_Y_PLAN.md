# 08 — Comprensión, arquitectura y plan de fases

Documento escrito por Claude tras leer íntegramente `CLAUDE.md`, `README.md` y `docs/01` a `docs/07` (incluido el modelo de datos `06`). Fecha: 13/12/2026.

---

## Parte 1 — Lo que he entendido

**Usuario inicial.** Una sola persona, el propietario de la app (Samuel). Sin cuentas, perfiles múltiples, funciones sociales, rankings ni pagos. Español de España.

**Instrumento.** Guitarra eléctrica de seis cuerdas (una Squier Stratocaster), afinación estándar EADGBE (de la 6.ª, la más grave, a la 1.ª: Mi-La-Re-Sol-Si-Mi).

**Nivel de partida.** Cero absoluto: no lee partituras ni tablaturas, no conoce notas ni acordes. Cada palabra técnica (cuerda, traste, púa, acorde, riff, tablatura, tempo, compás…) se explica la primera vez que aparece.

**Resultado esperado.** Que toque música desde la primera sesión (5–15 minutos) y progrese de acompañamientos con acordes a riffs, punteo y, al final, solos. El éxito se mide por lo que puede tocar, no por lo que ha leído: la app separa «lo he visto» de «lo puedo tocar».

**Cómo se combinan acordes, canciones, riffs, punteo y solos.** Las canciones y acompañamientos son el hilo conductor; cada técnica se aprende porque la pide una pieza:
1. Día uno: un ritmo sobre cuerdas apagadas y una pieza original muy sencilla con cuerdas al aire.
2. Acordes abiertos fáciles (Em, Am, E, A, luego D, C, G) para acompañar piezas originales.
3. Tablatura y primeros riffs de una y dos cuerdas.
4. Cambios de acorde y rasgueos con metrónomo.
5. Técnica eléctrica (palm mute, power chords, ligados).
6. Melodías, pentatónica y frases; al final, solos originales.
La teoría aparece en píldoras de una o dos frases, solo cuando desbloquea lo que se va a tocar.

**Nombres de acordes.** Siempre los dos: «Mi menor · Em», «La mayor · A». En ajustes se puede elegir ver ambos (por defecto), solo español o solo internacional, pero internamente todo usa el identificador internacional (`Em`, `A`, `C#`). B = Si natural (convención internacional moderna), y se aclara una vez la confusión histórica de la «B/H» alemana.

**Qué contenido podemos mostrar y qué se enlaza.** Dentro de la app solo se muestran tablaturas, acordes y audio que sean **originales de la app**, de **dominio público verificado** o **con licencia expresa**. Las canciones conocidas aparecen como ficha educativa (título, artista, habilidades que pide, dificultad) con **enlace externo** a la fuente. En la biblioteca privada, el propio usuario puede registrar referencias, URLs y notas, y en una fase posterior importar archivos propios obtenidos legítimamente, siempre con metadatos de fuente y estado de derechos, sin scraping, sin descargas automáticas y sin opción de compartir o publicar.

**MVP frente a fases posteriores.**
- MVP (P0): onboarding corto, navegación, inicio, ruta visual, motor de lecciones, 10 lecciones reales, 5 piezas originales, diagramas de acordes, tablatura, metrónomo, XP/racha/objetivo, guardado local con copia de seguridad, perfil, estados de error y pruebas. Y en audio: permiso de micrófono, medidor de señal, afinador y detección de notas sueltas con confianza.
- P1: reproductor de ejemplos, «toca conmigo» sincronizado, control de velocidad y bucles, catálogo de canciones conocidas con enlaces, detección de ritmo, acordes en condiciones controladas, oído.
- P2: bends y vibrato, precisión rítmica, solos adaptativos, nube, cuenta y multi-dispositivo.

**Cómo la práctica desde el día uno dirige la ruta.** Cada lección termina en música tocada (paso «Práctica musical»). El orden de las lecciones se decide por la siguiente pieza que se quiere tocar, y las habilidades que esa pieza necesita son las que se enseñan justo antes. Desbloquear piezas es la recompensa principal; el XP y la racha acompañan.

**Cómo funcionará de verdad el reconocimiento de audio.**
- Pide el micrófono solo cuando el usuario pulsa un botón, explicando para qué. Todo se analiza en el propio navegador; el audio no sale del dispositivo ni se graba.
- Se desactivan la cancelación de eco, la supresión de ruido y el control automático de ganancia del navegador, que deforman el sonido de una guitarra.
- Cada ~20 ms se mide el volumen (para saber si hay señal, si hay demasiado ruido o si satura) y se estima la frecuencia con el algoritmo YIN, que además da una medida de cuánto se parece la señal a una nota limpia: esa es la **confianza**.
- Solo se anuncia una nota si se repite de forma estable en varias mediciones seguidas y con confianza suficiente. Si no, la app dice «no oigo nada», «hay mucho ruido» o «no estoy seguro», nunca inventa.
- Límites honestos: funciona con **una nota cada vez** (no acordes todavía); puede confundirse de octava con algunos armónicos; la distorsión, el ruido de la habitación y el micrófono del portátil empeoran la precisión; hay una latencia de unos 50–100 ms. La detección de ritmo y de acordes se añadirá más tarde con su propio indicador de confianza.
- **No puedo probarlo con una guitarra real desde la nube.** He podido probarlo con señales sintéticas que imitan una cuerda pulsada y, en un navegador real, con un micrófono falso que reproduce esos sonidos. Por eso las funciones de audio aparecen marcadas como «Beta · pendiente de validar con tu guitarra» hasta que tú completes la prueba guiada de las seis cuerdas (ver sección de pruebas).

### Contradicciones, ambigüedades y riesgos detectados

1. **Orden de los acordes duplicado.** El Nivel 1 ya enseña Em, Am, E y A, y el Nivel 3 se titula «Primeros acordes» y repite Em, Am, E, A y D. *Decisión propuesta:* el Nivel 1 enseña Em y Am (dos y tres dedos, los más fáciles) para acompañar desde el principio; el Nivel 3 amplía a E, A y D. No hace falta que decidas nada salvo que prefieras otro orden.
2. **Nivel 5 repite C dos veces** y la lista «C, G, D, A, E, C» parece un error de edición. Lo trato como C, G, D, A, E y variantes.
3. **P2 repite «Seguimiento de bends y vibrato»** dos veces. Sin efecto.
4. **Numeración de principios en `CLAUDE.md`:** hay dos «3». Sin efecto, no toco el archivo.
5. **«La progresión debe depender de habilidades demostradas»** frente a lo que la app puede escuchar en el MVP (notas sueltas, no acordes ni ritmo). *Solución:* cada habilidad tiene tres estados visibles: «Vista», «Practicada (guiada, sin evaluar)» y «Verificada por audio». Los acordes y ritmos del MVP solo pueden llegar a «Practicada» con autoevaluación explícitamente etiquetada; nunca se marcan como verificados.
6. **«Solo mostrar feedback si el análisis ha sido probado con guitarra real»** (`CLAUDE.md`, principio 8) frente a que yo no puedo tocar tu guitarra. *Solución:* el audio funciona desde el primer día pero va etiquetado como beta hasta que tu prueba guiada registre las seis cuerdas detectadas; ese registro queda guardado en la app.
7. **Racha «con práctica real mínima».** Sin audio fiable no se puede comprobar que tocaste. *Definición propuesta:* el día cuenta si completas una lección o acumulas 3 minutos de práctica activa (metrónomo, afinador, pieza o ejercicio en marcha). Es configurable.
8. **Nombre de la carpeta.** La carpeta se llama «Proyecto guitarra Squire» y la marca es «Squier». En la app uso «Squier» desde un único archivo de configuración (`src/config/brand.ts`).
9. **Marca de terceros.** Además del nombre, la silueta de la Stratocaster y su pala son marcas de Fender. Las ilustraciones de guitarra de la app son genéricas y no imitan esa forma.
10. **Canciones conocidas en el día uno.** Los documentos quieren canciones conocidas como motivación, pero solo enlazadas. Por tanto, todo lo que se toca dentro de la app al principio son piezas originales. Es una consecuencia de la política de derechos, no un bloqueo.
11. **Copia privada.** No afirmaré en la app que algo es legal de copiar. La biblioteca guarda la nota de derechos que el usuario escriba y avisa de los requisitos; no valida legalidad.
12. **Ejecutar la app en tu Mac.** Desde la nube no puedo instalar paquetes en tu ordenador. Te dejo un lanzador de doble clic; necesitará que tengas Node.js instalado (una sola vez, instalador oficial).

---

## Parte 2 — Propuesta técnica

### Entorno inspeccionado
- Tu carpeta contenía solo `CLAUDE.md`, `README.md` y `docs/` (sin Git, sin código).
- Construyo y pruebo en un contenedor en la nube (Node 22, npm 10, Chrome 158 para pruebas), y copio el proyecto a tu carpeta sin tocar tus archivos existentes.
- Versiones actuales comprobadas en npm (13/12/2026): React 19.3, Vite 8.4, @vitejs/plugin-react 6.3, Vitest 5.1, Testing Library React 16.3, Playwright 1.66, react-router 8.5, idb 8.0.
- **TypeScript 6.0** en lugar de 7.0: la 7.0 (reescrita en Go) aún no es compatible con el linter `typescript-eslint` (exige < 6.1). Cuando lo sea, se actualiza.

### Arquitectura (capas)
- **UI** (`components/`, `features/`): pantallas y componentes reutilizables; sin reglas musicales dentro.
- **Dominio** (`domain/`): notas, afinación, acordes, tablatura, XP, racha, habilidades. Funciones puras y probadas.
- **Datos** (`data/`): lecciones, piezas, acordes como contenido estructurado (TypeScript tipado).
- **Servicios** (`services/`): audio (contexto, metrónomo, tonos de referencia, micrófono, detector de tono) y almacenamiento.
- **Persistencia**: interfaces `UserSettingsRepository`, `ProgressRepository`, `PracticeSessionRepository`, `ContentRepository` con implementación IndexedDB; mañana se puede añadir una implementación remota (p. ej. Supabase) sin cambiar pantallas.
- **Marca** centralizada en `src/config/brand.ts` (nombre, nombre de mascota, avisos).

### Estructura de carpetas
Sigue la de `docs/05` con estos añadidos: `src/config/` (marca), `src/services/audio/pitch/` (detector), `tests/e2e/` (Playwright) y `tests/fixtures/` (sonidos sintéticos de prueba).

### Dependencias (todas de npm, licencia MIT o similar, sin servicios externos)
- Producción: `react`, `react-dom`, `react-router`, `idb` (envoltorio fino de IndexedDB).
- Desarrollo: `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/*`, `fake-indexeddb` (IndexedDB en pruebas), `@playwright/test`, `eslint` + `typescript-eslint`.
- Sin librería de interfaz genérica ni de detección de tono: el detector YIN es propio (unas 100 líneas, probado), para poder controlarlo y medirlo.
- Tipografía: la redondeada del sistema (SF Pro Rounded en Mac/iPhone), sin descargas.

### Persistencia local
IndexedDB para ajustes, progreso, sesiones de práctica, registro de validación de audio y (más adelante) biblioteca. Exportar copia JSON y restaurarla con validación de formato y versión (`schemaVersion`). Borrado total con confirmación dentro de la app.

### Audio y metrónomo
- Un único `AudioContext` creado al primer toque del usuario (requisito de los navegadores).
- Metrónomo con planificación anticipada sobre el reloj de audio (técnica «lookahead»: un temporizador ligero programa los clics 100 ms por delante en el reloj del `AudioContext`, que es preciso). La animación visual se sincroniza leyendo ese mismo reloj.
- Tonos de referencia sintetizados (cuerda pulsada Karplus-Strong) para afinar de oído y oír cada nota. Sin grabaciones comerciales.

### Micrófono, análisis, latencia, confianza, ruido y pruebas con guitarra real
- Estados explícitos de permiso: no soportado, sin pedir, pidiendo, concedido, denegado, error.
- Estados por medición: silencio, señal saturada, ruido (señal sin tono claro), «no estoy seguro», nota detectada con confianza.
- Calibración de ruido: 2 segundos en silencio para medir el ruido de la habitación y fijar el umbral de señal.
- Estabilidad: la nota se confirma tras varias mediciones coincidentes (± 50 cents).
- Referencia La4 ajustable (430–450 Hz).
- Medidas: latencia estimada (tamaño de ventana + la que informa el navegador), tasa de detección y falsos positivos en la prueba guiada.
- **Prueba guiada de validación** (pantalla «Prueba de audio»): tocas cada cuerda al aire; la app registra si la reconoce, cuánto tarda y con qué confianza, y guarda solo esos números (nunca audio).
- Pruebas automáticas: señales sintéticas (seno, diente de sierra rica en armónicos, cuerda pulsada con ruido) en unidades, y Chrome con micrófono falso alimentado con un WAV sintético en end-to-end.

### Pruebas
- Unitarias (Vitest): dominio musical, XP, racha (incluido cambio de día y medianoche), detector de tono, planificador del metrónomo, copia de seguridad.
- Componentes (Testing Library): onboarding hasta la primera lección; completar lección y recibir XP una sola vez; persistencia al recargar.
- End-to-end (Playwright + Chrome): navegar todas las secciones en móvil y escritorio, sin botones sin acción, y el afinador con micrófono falso.
- Manuales con tu guitarra: lista de comprobación en `docs/09`.

### Skills disponibles
He buscado en tus skills de claude.ai skills para diseño de interfaz, accesibilidad, React/TypeScript, Web Audio y pruebas: **no tienes ninguna instalada para esos temas**, y no he instalado nada externo. Las únicas pertinentes son skills integradas de Claude Code, de Anthropic, que no requieren instalación:
- `code-review`: revisa el código en busca de errores. Útil al cerrar cada fase.
- `simplify`: propone simplificaciones de código ya escrito.
- `security-review`: revisa seguridad (útil para la importación de copias de seguridad y de archivos de la biblioteca).
- `run`: arrancar y probar la app.
No las aplico a ciegas: las usaré al final de cada fase cuando aporten. Accesibilidad y diseño se cubren con reglas propias (contraste, etiquetas ARIA, tamaños táctiles de 44 px, movimiento reducido) y, si lo autorizas más adelante, con `@axe-core/playwright` (auditoría automática de accesibilidad, de Deque, licencia MPL-2.0).

### Preparación para una app publicada
- PWA (manifest, iconos propios, service worker) para instalarla en el móvil.
- Marca y textos centralizados; sustituir «Squier» antes de publicar.
- Repositorios intercambiables para añadir nube y cuenta sin rehacer pantallas.
- Auditoría de derechos por pieza antes de cualquier distribución.
- Para tiendas de apps, la ruta natural es empaquetar la misma web con Capacitor; el reconocimiento de audio funciona igual.

---

## Parte 3 — Plan por fases

Cada fase termina con pruebas, build, documentación actualizada e informe honesto de qué funciona y qué no.

### Fase 1 — Base y primer día con la guitarra *(hecha el 13/12/2026, pendiente de tu prueba con guitarra real; ver `09_ESTADO_FASE_1.md`)*
**Entregables:** proyecto React+TS+Vite; marca centralizada; mascota original «Plec» (púa) en SVG con 5 expresiones y animaciones; navegación de 5 secciones móvil-primero; onboarding de 7 pasos; inicio con objetivo diario, racha, continuar y pieza desbloqueada; persistencia IndexedDB con exportar/restaurar/borrar; metrónomo Web Audio; micrófono con permiso, medidor de señal, calibración de ruido, afinador y detector de notas sueltas; prueba guiada de validación; motor de lecciones con 6 tipos de ejercicio; 5 lecciones del Nivel 0–1; 2 piezas originales con tablatura sincronizada al metrónomo; primer acorde (Em) con diagrama; XP sin duplicados y racha.
**Límites:** sin detección de ritmo ni acordes; acordes y ritmos solo como práctica guiada etiquetada; sin PWA ni biblioteca privada todavía.
**Aceptación:** onboarding → primera lección sin bloqueos; XP una sola vez por lección; progreso intacto tras recargar; metrónomo arranca/para y suena a tempo; afinador reconoce las 6 cuerdas en señal sintética y con micrófono falso en Chrome; estados claros si se deniega el micrófono; ningún botón sin acción; build y pruebas en verde; validación con tu guitarra pendiente y documentada.

### Fase 2 — Escuchar notas en los ejercicios
**Entregables:** ejercicios de notas y riffs de una cuerda evaluados nota a nota por audio; «toca conmigo» con cuenta atrás y bucle de fragmentos; control de velocidad; ajuste de latencia; informe de la prueba con tu guitarra (directo al ordenador o con amplificador).
**Aceptación:** con tu guitarra, ≥ 90 % de notas sueltas reconocidas en la prueba guiada y < 5 % de falsos positivos; si no se alcanza, se ajusta y se documenta el límite.

### Fase 3 — Acordes y acompañamientos
**Entregables:** acordes Em, Am, E, A, D, C, G con diagramas, digitación, errores habituales y audio de referencia sintetizado; ejercicios de cambios cronometrados; rasgueos con patrones visuales; completar 10 lecciones y 5 piezas originales; mapa de ruta Niveles 0–3.
**Aceptación:** 10 lecciones y 5 piezas jugables de principio a fin; nombres siempre en doble nomenclatura.

### Fase 4 — Progreso y motivación
**Entregables:** calendario, estado por habilidad (vista/practicada/verificada), repasos espaciados, insignias, monedas y accesorios de la mascota, retos semanales.
**Aceptación:** sin XP infinito, cambio de día correcto, insignias solo por hitos reales.

### Fase 5 — Biblioteca privada de estudio  *(requiere tu visto bueno sobre derechos)*
**Entregables:** fichas de canciones conocidas con enlace externo, fuente, fecha y nota de derechos; importación local de archivos de texto/tablatura que tú aportes, guardados solo en el dispositivo y sin opción de compartir.
**Aceptación:** sin scraping, sin descargas automáticas, sin exportación pública; metadatos de procedencia obligatorios.

### Fase 6 — Ritmo y acordes detectados
**Entregables:** detección de golpes (onsets) para evaluar rasgueos y pulso; reconocimiento de acordes abiertos en condiciones controladas (perfil de croma), siempre con confianza visible.
**Aceptación:** medido con tu guitarra; si la fiabilidad no llega al umbral, la función queda como guiada y se dice.

### Fase 7 — Riffs, punteo y solos
Tablatura más rica, power chords, palm mute, ligados, pentatónica, frases y solos originales; bends y vibrato solo si la medición lo permite.

### Fase 8 — PWA, pulido y preparación de publicación
Instalación en móvil, modo sin conexión, auditoría de accesibilidad, rendimiento, revisión de marca y derechos.
