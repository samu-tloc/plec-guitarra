// Antes de arrancar la app: si falta alguna dependencia declarada en package.json
// (por ejemplo, tras una actualización), ejecuta «npm install» automáticamente.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
const missing = names.filter((n) => !existsSync(new URL(`../node_modules/${n}/package.json`, import.meta.url)));

if (missing.length) {
  console.log(`\nFaltan piezas nuevas de la app (${missing.join(', ')}). Instalándolas…\n`);
  const r = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install'], { stdio: 'inherit' });
  if (r.status !== 0) {
    console.error('\nLa instalación falló. Comprueba la conexión a Internet y vuelve a intentarlo.');
    process.exit(r.status ?? 1);
  }
}
