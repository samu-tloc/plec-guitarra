# 03 — Requisitos funcionales y MVP

## MVP: objetivo

Una aplicación personal funcional que permita tocar música desde la primera sesión, con reconocimiento de audio real como capacidad principal. Debe permitir:
- configurar guitarra eléctrica y nivel principiante;
- iniciar una primera sesión;
- aprender las partes de la guitarra y las cuerdas;
- leer una tablatura muy básica;
- tocar una melodía o riff original sencillo;
- aprender un primer acorde;
- practicar con metrónomo;
- conceder acceso al micrófono de forma explícita, comprobar señal y ofrecer afinador/detección de notas monofónicas reales con feedback de confianza;
- practicar un acompañamiento/canción original sencilla desde el primer día;
- ganar XP y mantener una racha;
- guardar el progreso al cerrar y volver a abrir.

## Funcionalidades P0 — imprescindibles

1. Onboarding corto.
2. Navegación responsive.
3. Pantalla de inicio.
4. Ruta de aprendizaje visual.
5. Motor de lecciones con varios tipos de ejercicio.
6. Contenido de al menos 10 lecciones iniciales reales.
7. Biblioteca de al menos 5 piezas originales o de dominio público verificadas.
8. Diagramas de acordes.
9. Tablatura visual.
10. Metrónomo funcional.
11. XP, racha y objetivo diario.
12. Guardado local persistente.
13. Perfil y preferencias.
14. Estados vacíos, errores y feedback.
15. Pruebas de los flujos principales.

## Funcionalidades P1 — después del MVP

- Reproductor de ejemplos musicales.
- Modo “toca conmigo” con tablatura sincronizada.
- Control de velocidad.
- Repetición de fragmentos.
- Biblioteca de canciones conocidas con enlaces externos legales.
- Detección de ritmo y evaluación de rasgueos.
- Reconocimiento de acordes en condiciones controladas, con indicador de confianza.
- Entrenamiento auditivo.

## Funcionalidades P2 — avanzadas

- Seguimiento de bends y vibrato, si la tecnología lo permite.
- Evaluación de precisión rítmica.
- Seguimiento de bends y vibrato, si la tecnología lo permite.
- Solos y ejercicios adaptativos.
- Sincronización en la nube.
- Cuenta personal y acceso desde varios dispositivos.

## Onboarding

1. Bienvenida.
2. Confirmar guitarra eléctrica de seis cuerdas.
3. Confirmar afinación estándar EADGBE.
4. Nivel: nunca he tocado.
5. Objetivo diario: 5, 10 o 15 minutos.
6. Presentar mascota.
7. Empezar primera lección inmediatamente.

Evitar preguntas innecesarias.

## Metrónomo

- BPM configurables, por ejemplo 40–220.
- Play/pause.
- Tap tempo, si es viable.
- Compases básicos.
- Acento del primer pulso.
- Sonido y señal visual sincronizados.
- Evitar temporizadores imprecisos basados solo en setInterval si existe una alternativa Web Audio API.

## Mástil y diagramas

- Mostrar seis cuerdas.
- Indicar afinación y nombres.
- Identificar trastes.
- Mostrar posición de dedos.
- Distinguir cuerdas abiertas, pulsadas y silenciadas.
- Accesibilidad con etiquetas y estados claros.

## Racha y XP

- La racha requiere completar una práctica mínima definida.
- Usar fecha local y manejar cambio de día.
- Evitar doble contabilización al cruzar medianoche.
- El XP de una actividad no debe poder repetirse ilimitadamente.
- La práctica libre puede contar para el objetivo diario con límites configurables.

## Persistencia

- Crear interfaz de almacenamiento independiente.
- Guardar ajustes, progreso, racha, XP, historial y contenidos desbloqueados.
- Permitir exportar una copia de seguridad JSON.
- Permitir restaurar copia de seguridad con validación.
- No depender de una base de datos remota en el MVP.

## Pruebas de aceptación

- Completar onboarding y empezar lección.
- Completar un ejercicio y recibir feedback.
- Repetir un ejercicio.
- Completar una lección y obtener XP una sola vez.
- Ver desbloqueo correcto.
- Cerrar y abrir la app y conservar el progreso.
- Cambiar objetivo diario.
- Ejecutar y detener metrónomo.
- Navegar por todas las secciones.
- Verificar en móvil y escritorio.
- Confirmar que no hay botones sin acción.
