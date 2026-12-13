# Proyecto de aprendizaje de guitarra — paquete inicial

Este paquete contiene la especificación funcional y pedagógica para construir una aplicación personal de aprendizaje de guitarra eléctrica, empezando desde cero.

**Nombre de trabajo:** Squier (provisional y solo para uso privado). Squier es una marca de Fender; no presentar el proyecto como oficial ni utilizar sus logotipos. Si se publica o distribuye, elegir otra marca o solicitar autorización. Mantener el nombre configurable.

## Cómo usar este paquete

1. Crea una carpeta nueva para el proyecto en tu ordenador.
2. Descomprime este paquete dentro de esa carpeta.
3. Abre esa carpeta con Claude Code.
4. Claude Code debe leer primero `CLAUDE.md` y todos los documentos de `docs/`.
5. Pega el contenido de `docs/07_PROMPT_INICIAL_CLAUDE_CODE.md` como primera instrucción.
6. No permitas que empiece a generar una aplicación completa sin antes presentar su comprensión, arquitectura, plan de fases y riesgos.

## Qué queremos construir

Una aplicación sencilla y motivadora para una persona sin conocimientos musicales que quiere tocar canciones con guitarra desde el primer día. La práctica real, el acompañamiento y las canciones guían el aprendizaje; la teoría aparece solo cuando ayuda a tocar. Debe enseñar acordes con nomenclatura española e internacional, ritmo, riffs, punteo, escalas y, en fases posteriores, solos. El reconocimiento real del sonido mediante micrófono es una capacidad central y se construye por etapas, empezando por afinación y notas individuales.

La experiencia debe ser muy visual y gamificada, con una mascota original, lecciones cortas, rachas y progresión.

## Alcance técnico recomendado

- Primera versión: aplicación web local, responsive y con posibilidad de instalarse como PWA.
- Stack inicial recomendado: React + TypeScript + Vite.
- Estilos: CSS modular o sistema de estilos consistente, sin depender de un kit visual genérico.
- Persistencia inicial: IndexedDB o localStorage mediante una capa de almacenamiento aislada.
- Audio: Web Audio API para metrónomo, tonos y análisis del micrófono.
- Reconocimiento de guitarra: parte del MVP; captura local con permiso explícito, afinación y detección monofónica probadas con guitarra real. Ampliar gradualmente a ritmo y acordes, informando con claridad de límites y estados.
- Backend y sincronización: no necesarios para el MVP personal; dejar una interfaz de repositorio preparada para incorporar Supabase más adelante.

## Importante

Los enlaces públicos a tablaturas y acordes no autorizan automáticamente a copiar su contenido. Consultar `docs/04_DERECHOS_MUSICALES_Y_CANCIONES.md`. El MVP es de uso exclusivamente personal y local. Puede contemplar una biblioteca privada de estudio y material introducido/importado por el usuario desde fuentes a las que tenga acceso legítimo, sin distribución ni scraping automático. Mantener controles para que nada se publique o comparta. La excepción de copia privada en España tiene requisitos y límites; no asumir que cualquier tablatura pública puede copiarse.
