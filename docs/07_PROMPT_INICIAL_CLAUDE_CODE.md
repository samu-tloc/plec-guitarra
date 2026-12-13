# Prompt inicial para Claude Code

## Objetivo central

Construye una aplicación que consiga que el usuario coja la guitarra y toque canciones desde el primer día. La práctica real, los acompañamientos y las canciones son el centro de producto; la teoría se introduce solo cuando ayuda a tocar. El reconocimiento real del sonido es una función clave: forma parte del MVP en un alcance honesto y verificable (permiso de micrófono, señal, afinación y detección monofónica). Amplíalo después a ritmo y acordes. Nunca finjas que has escuchado o evaluado una ejecución.

Lee primero, íntegramente y en este orden:
1. `CLAUDE.md`
2. `README.md`
3. Todos los documentos de `docs/`, especialmente `01_PRODUCT_BRIEF.md`, `02_PEDAGOGIA_Y_RUTA.md`, `03_FUNCIONALIDADES_Y_MVP.md`, `04_DERECHOS_MUSICALES_Y_CANCIONES.md` y `05_ARQUITECTURA_TECNICA.md`.
4. `docs/06_MODELO_DATOS_Y_EJEMPLOS.json`.

Todavía no empieces a programar.

## Parte 1 — Confirma comprensión

Quiero que me confirmes con tus propias palabras:
- quién es el usuario inicial;
- qué instrumento aprende;
- desde qué nivel parte;
- qué resultado debe conseguir;
- cómo se combinan acordes, canciones, riffs, punteo y solos;
- cómo se mostrarán los nombres de acordes en español e inglés;
- qué contenido musical podemos mostrar y qué debe enlazarse externamente;
- qué entra en el MVP y qué queda para fases posteriores.
- cómo la práctica de canciones/acompañamiento desde el día uno dirige la ruta;
- cómo funcionará de verdad el reconocimiento de audio y qué límites tiene.

No respondas simplemente “lo he entendido”. Demuestra que has leído los documentos y señala cualquier contradicción, ambigüedad o riesgo.

## Parte 2 — Propuesta técnica

Inspecciona el entorno y propón:
- arquitectura de aplicación;
- estructura de carpetas;
- stack y dependencias;
- estrategia de persistencia local;
- estrategia de audio y metrónomo;
- estrategia de captura y análisis local del micrófono, latencia, confianza, ruido y pruebas con guitarra real;
- estrategia de pruebas;
- skills disponibles que podrían acelerar o mejorar el desarrollo.

Busca e identifica skills pertinentes para diseño de interfaz, accesibilidad, React/TypeScript, Web Audio/reconocimiento musical y pruebas. Explica qué aporta cada una y comprueba su procedencia y compatibilidad antes de recomendarla. No instales ni ejecutes skills desconocidas sin inspeccionar primero sus instrucciones. Si no hay skills disponibles, indícalo y continúa sin bloquear el trabajo.
- cómo preparar la futura migración a una app independiente publicada.

El nombre de trabajo es Squier, por la guitarra del usuario. Es una marca de Fender: no utilices logotipos ni sugieras afiliación oficial. Mantén el nombre centralizado y sustituible antes de cualquier publicación. Mantén el nombre visible centralizado y fácilmente sustituible.

## Parte 3 — Plan de ejecución

Divide el trabajo en fases pequeñas y verificables. Prioriza base de app, experiencia de tocar desde el día uno, acompañamientos y canciones originales, acordes, audio real en MVP (permiso, señal, afinador y notas monofónicas), metrónomo, progreso local; después añade ritmo/acordes detectados, riffs/punteos/solos, biblioteca y pulido. Para cada fase indica entregables, límites y criterios de aceptación.

Para cada fase indica entregables y criterios de aceptación.

## Parte 4 — Empieza a construir

Una vez hayas presentado la comprensión, arquitectura y plan, comienza con la Fase 1 sin esperar otra aprobación, salvo que detectes una decisión que realmente impida avanzar.

Construye una aplicación real en el directorio de trabajo, no una maqueta estática ni una respuesta ilustrativa. Usa React + TypeScript + Vite si el entorno lo permite y comprueba las versiones actuales.

Prioriza:
- mascota original basada en una púa de guitarra antropomórfica, simple y fácil de animar;
- diseño visual muy cuidado;
- experiencia móvil;
- navegación funcional;
- identidad visual original;
- componentes reutilizables;
- accesibilidad;
- código mantenible.

Implementa reconocimiento de audio real y gradual: captura con consentimiento, análisis local siempre que sea posible, estados explícitos de permiso/señal/ruido/confianza, afinación y detección monofónica inicial; prueba con guitarra real y reporta límites. No muestres resultados inventados ni marques una ejecución como acertada sin evidencia de audio. No grabes ni almacenes audio por defecto. No hagas scraping ni descargas automáticas de tablaturas. Diseña una biblioteca privada que permita registrar fuentes y, si el usuario aporta material local, organizarlo para su estudio personal respetando la legalidad y las condiciones de acceso. No compartas ni publiques ese material. No inventes derechos o licencias.

Al terminar la primera fase:
- ejecuta las pruebas disponibles;
- ejecuta el build;
- corrige errores;
- indica qué funciona realmente;
- indica qué queda pendiente;
- proporciona instrucciones sencillas para ejecutar la aplicación.

## Forma de colaboración

Soy el usuario y responsable del producto, no un desarrollador profesional. Explícame las decisiones técnicas en lenguaje claro, sin ocultar limitaciones. No me pidas que tome decisiones técnicas menores que puedas resolver razonablemente. Cuando haya una decisión relevante de producto o derechos, consúltamela.

No sobrescribas ni borres archivos sin autorización. Mantén documentación actualizada.
