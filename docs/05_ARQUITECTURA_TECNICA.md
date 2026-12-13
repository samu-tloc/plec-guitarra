# 05 — Arquitectura técnica recomendada

## Objetivo

Construir primero una aplicación personal local, sin backend innecesario, pero con una arquitectura que permita convertirla después en una aplicación independiente publicada y sincronizada.

## Stack inicial

- React.
- TypeScript.
- Vite.
- CSS modular o una solución de estilos consistente.
- Web Audio API para metrónomo y tonos.
- IndexedDB para datos estructurados; localStorage solo para preferencias pequeñas.
- PWA para instalación en dispositivos compatibles.
- Vitest y Testing Library para pruebas.
- Playwright para pruebas end-to-end cuando sea viable.

Claude Code debe comprobar versiones y compatibilidad actuales antes de instalar dependencias. No fijar versiones antiguas sin motivo.

## Estructura de carpetas propuesta

src/
  app/
    App.tsx
    routes/
    providers/
  components/
    layout/
    feedback/
    mascot/
    music/
    gamification/
  features/
    onboarding/
    learning/
    lessons/
    songs/
    training/
    progress/
    profile/
  domain/
    music/
      notes.ts
      chords.ts
      tuning.ts
      tablature.ts
    learning/
      skills.ts
      progression.ts
      spacedRepetition.ts
    gamification/
      xp.ts
      streaks.ts
  data/
    worlds/
    lessons/
    exercises/
    songs/
    chords/
  services/
    audio/
    metronome/
    tuner/
    storage/
  styles/
  types/
  utils/

public/
  assets/
    mascot/
    worlds/
    badges/
    icons/
    audio/

docs/
tests/

## Separación de capas

- UI: presenta información y recibe interacciones.
- Dominio: reglas musicales, pedagógicas y de gamificación.
- Datos: contenido estructurado.
- Servicios: audio, almacenamiento y futuras integraciones.
- Persistencia: repositorio intercambiable.

No colocar reglas musicales dentro de componentes visuales.

## Modelo de almacenamiento

Crear interfaces:
- UserSettingsRepository
- ProgressRepository
- PracticeSessionRepository
- ContentRepository

Implementación inicial local. En el futuro, una implementación remota podrá sustituirla sin reescribir pantallas.

## Audio

- Metrónomo: Web Audio API y scheduling basado en AudioContext.
- Notas de referencia: osciladores o samples propios.
- Reproductor: solo audio original, autorizado o de dominio público verificado.
- Micrófono: pedir permiso explícito, explicar uso, procesar localmente y ofrecer estados claros de permiso/señal/ruido.
- Afinador: estimación de frecuencia y conversión a nota/afinación; mostrar margen de error y permitir calibración.
- No afirmar que se reconoce una nota si solo se está reproduciendo un tono de referencia.

## Reconocimiento de guitarra

Es una capacidad central y forma parte del MVP en un alcance acotado: visualización de señal, afinador y detección monofónica de notas con confianza. Es una función compleja por:
- ruido ambiental;
- armónicos;
- distorsión;
- acordes simultáneos;
- latencia;
- diferencias de pastillas y amplificadores.

Implementar el análisis con Web Audio API (por ejemplo autocorrelación/YIN o algoritmo equivalente evaluado), sin afirmar precisión antes de probar con guitarra real, pastillas y niveles de ruido diversos. Medir latencia, tasa de detección y falsos positivos; mostrar “no se detecta señal” o “no estoy seguro” en vez de inventar resultados. Validar primero afinación y notas individuales; luego ritmo y acordes. La evaluación de solos, bends y vibrato queda para fases posteriores. No enviar audio a servidores ni guardarlo por defecto.

## Seguridad y privacidad

- El MVP no necesita cuenta ni servidor.
- No enviar audio del micrófono a servicios externos.
- Procesar localmente cuando sea posible.
- No grabar ni guardar audio sin una acción explícita.
- Documentar permisos y tratamiento de datos.
- Incluir exportación y borrado de datos locales.

## Preparación para futura publicación

- PWA instalable.
- Diseño responsive.
- Manifest e iconos.
- Pruebas en móvil.
- Separar configuración y branding.
- Preparar backend opcional (por ejemplo Supabase) solo cuando haya necesidad real de sincronización, autenticación o uso multi-dispositivo.

## Claude Code

Trabajar desde la carpeta raíz del proyecto. Mantener `CLAUDE.md` como instrucciones permanentes. Usar Git y commits pequeños. Inspeccionar, planificar, implementar y verificar. No ejecutar comandos destructivos sin autorización.
