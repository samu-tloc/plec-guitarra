# APK de Android y actualizaciones

Estado: 14/12/2026. Uso personal (no se publica en Google Play).

## Cómo se construye

- La app web se empaqueta con **Capacitor 9** (`capacitor.config.ts`, carpeta `android/`).
  La web compilada (`dist/`) va **dentro** de la APK: funciona sin conexión.
- Identificador fijo del paquete: `app.plec.guitarra`. No cambiarlo nunca
  (Android lo trataría como otra app y no se conservaría el progreso).
- `.github/workflows/android.yml` compila la APK en GitHub Actions en cada cambio de `main`:
  tests → build web → `cap sync` → `gradlew assembleRelease` firmada → Release `apk-N`.
- Enlace fijo a la última versión:
  `https://github.com/samu-tloc/plec-guitarra/releases/latest/download/plec.apk`
- Versión: `versionCode` = número de ejecución del workflow; `versionName` = `1.0.N`.
- La CLI de Capacitor exige Node ≥ 24 (solo se usa en GitHub; en el Mac basta con Node 22 para `npm run dev`).

## Firma (importante)

- Todas las APK se firman con la **misma clave** (`plec-release.p12`, alias `plec`).
  Con la misma firma Android permite instalar encima y **conserva el progreso**.
- La clave **no está en el repositorio** (es público). Vive en dos secretos de GitHub:
  `PLEC_KEYSTORE_BASE64` y `PLEC_KEYSTORE_PASSWORD` (en el repo se guardaron como `LEC_KEYSTORE_*`; el workflow acepta ambos). Copia de respaldo privada en los archivos del proyecto.
- Si los secretos faltan, el workflow avisa y no compila (no genera APK con otra firma).
- Si la clave se pierde, las siguientes APK no podrán instalarse encima: habría que
  exportar el progreso, desinstalar e importar.

## Permisos

- `INTERNET` (Capacitor), `RECORD_AUDIO` y `MODIFY_AUDIO_SETTINGS` para el afinador y la escucha.
  Android pide permiso la primera vez que se activa el micrófono. No se graba audio.

## Diferencias con la web

- Copia de seguridad: el WebView de Android no permite descargas, así que «Exportar»
  abre el menú Compartir de Android (`src/services/platform/saveTextFile.ts`, plugins
  `@capacitor/filesystem` y `@capacitor/share`). Importar usa el selector de archivos normal.
- Progreso: la APK y la web (GitHub Pages) guardan el progreso **por separado**.
  Para pasarlo de una a otra: Exportar en una, Importar en la otra.

## Cómo se actualiza

- **Web (GitHub Pages)**: cada cambio en `main` se publica solo en 1–2 minutos; basta con recargar.
- **APK**: cada cambio genera una APK nueva en Releases. Se descarga e instala encima;
  el progreso se conserva. (La app no se actualiza sola: no está en Google Play.)

## Pendiente / no verificado

- Primera APK: Release apk-4 (1.0.4), firmada con la clave fija (certificado comprobado). Falta instalarla en el Android de Samuel
  (arranque, micrófono, exportar/importar).
- Iconos y pantalla de inicio generados a partir de Plec (`android/app/src/main/res`).
