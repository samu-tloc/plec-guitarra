import { Capacitor } from '@capacitor/core';

export type SaveResult = 'downloaded' | 'shared' | 'cancelled';

/**
 * Guarda un archivo de texto (p. ej. la copia de seguridad).
 * - Navegador: descarga normal.
 * - App Android (Capacitor): el WebView no permite descargas, así que se escribe
 *   en la caché de la app y se abre el menú «Compartir» de Android para que el
 *   usuario elija dónde guardarlo (Drive, Archivos, correo…).
 */
export async function saveTextFile(fileName: string, text: string, mimeType: string): Promise<SaveResult> {
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([
      import('@capacitor/filesystem'),
      import('@capacitor/share'),
    ]);
    const { uri } = await Filesystem.writeFile({ path: fileName, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try {
      await Share.share({ title: fileName, files: [uri], dialogTitle: 'Guardar copia de seguridad' });
      return 'shared';
    } catch {
      // El usuario cerró el menú sin elegir destino.
      return 'cancelled';
    }
  }
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
  return 'downloaded';
}
