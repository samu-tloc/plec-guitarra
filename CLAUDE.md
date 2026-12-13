# Instrucciones permanentes del proyecto

Lee `README.md` y todos los archivos de `docs/` antes de implementar cambios importantes.

## Producto

Construimos una aplicación personal para aprender guitarra eléctrica desde cero. El alumno no sabe teoría musical. La aplicación debe enseñar de forma sencilla, visual, progresiva y motivadora, haciendo que toque música desde la primera sesión.

Nombre de trabajo: Squier, porque el usuario posee una guitarra Squier Stratocaster. Es una marca de Fender: tratarla solo como nombre privado/provisional, no usar logotipos ni sugerir afiliación oficial. Centralizar el nombre visible en configuración y facilitar su sustitución antes de cualquier publicación o distribución.

## Principios no negociables

1. El motor del producto es tocar canciones con guitarra desde el primer día: práctica real, acompañamiento y canciones van antes que teoría musical.
2. Enseñar guitarra real, no convertirlo todo en cuestionarios.
3. Canciones y fragmentos musicales desde el principio, siempre respetando derechos.
3. Explicar cada término musical cuando aparece por primera vez, con lenguaje sencillo y español de España.
4. Mostrar nomenclatura española e internacional de acordes: Do/C, Re/D, Mi/E, Fa/F, Sol/G, La/A, Si/B.
5. Usar identificadores internos estables basados en notación internacional (C, D, E, F, G, A, B).
6. Empezar por guitarra eléctrica de seis cuerdas y afinación estándar EADGBE.
7. No asumir que el alumno sabe leer partituras ni tablaturas.
8. El reconocimiento real del sonido de la guitarra es central. Implementarlo por etapas empezando en el MVP por captura local con permiso explícito, afinación y detección monofónica; evaluar después ritmo y acordes. Nunca simular reconocimiento: solo mostrar feedback si el análisis existe, está activo y ha sido probado con guitarra real. Si no está disponible, ofrecer práctica guiada claramente etiquetada.
9. La aplicación es inicialmente privada, local y para uso exclusivo del usuario. Diseñar una biblioteca personal de estudio que permita registrar canciones y, si el usuario lo decide, incorporar material propio o archivos/contenido que haya obtenido legítimamente. No hacer scraping ni descargar automáticamente tablaturas de webs. No compartir, publicar ni distribuir material. La copia privada en España tiene requisitos y exclusiones: no afirmar que cualquier contenido visible en Internet se puede copiar legalmente. Mantener metadatos de fuente y estado de derechos.
10. No crear botones decorativos sin acción funcional.
11. Priorizar una experiencia móvil, accesible y sencilla.
12. Mascota: una púa de guitarra antropomórfica, original, sencilla y fácil de animar. Debe ser una forma de púa redondeada con ojos expresivos, boca y pequeños brazos/piernas opcionales. Evitar logos, marcas o diseños reconocibles de terceros.
13. Mantener el código modular, tipado, probado y documentado.
14. Antes de programar, identificar skills disponibles y proponer e inspeccionar las que ayuden al desarrollo (por ejemplo interfaz, accesibilidad, audio/Web Audio, React/TypeScript y pruebas). Verificar su procedencia y pertinencia, no instalar ni ejecutar skills externas sin revisión.

## Forma de trabajar

- Antes de programar, inspecciona el entorno y explica la arquitectura propuesta.
- Implementa en fases pequeñas.
- Antes de modificar, revisa el código existente y conserva las funcionalidades que funcionan.
- Ejecuta build, lint y tests disponibles tras cada fase.
- No declares una función terminada si no se ha probado.
- Registra limitaciones, decisiones y tareas pendientes.
- Mantén `docs/` actualizada.
- Usa Git si está disponible y realiza commits pequeños y descriptivos cuando el usuario lo autorice.
- No instales dependencias ni ejecutes comandos destructivos sin explicar su finalidad.
- Pide confirmación antes de operaciones que borren datos, sobrescriban archivos o publiquen contenido.

## Criterio de calidad

La aplicación debe sentirse como un producto educativo musical cuidado, no como una plantilla de administración. La mascota, la progresión, el mapa y las lecciones deben tener una identidad visual consistente.
