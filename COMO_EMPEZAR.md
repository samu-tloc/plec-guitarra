# Cómo abrir la app

## La primera vez (solo una vez)

1. Instala **Node.js** desde <https://nodejs.org> (botón «LTS», versión 22.22 o superior). Es un instalador normal de Mac.
2. Haz **doble clic** en `Abrir Squier.command`, en esta misma carpeta.
   - Si macOS pregunta si quieres abrirlo, di que sí. Se abrirá una ventana de Terminal: es normal.
   - La primera vez tardará unos minutos en instalar lo necesario (descarga de Internet).
3. Se abrirá el navegador en `http://localhost:5173`. Usa **Chrome, Edge o Safari**.

## Las demás veces

Doble clic en `Abrir Squier.command`. Deja la ventana de Terminal abierta mientras practicas; ciérrala al terminar.

## Si prefieres la Terminal

```bash
cd "~/Desktop/Proyecto guitarra Squire"
npm install        # solo la primera vez
npm run dev        # abre http://localhost:5173
```

Otros comandos: `npm test` (pruebas), `npm run build` (versión final en `dist/`), `npm run lint`.

## Micrófono

- El navegador te pedirá permiso la primera vez que pulses «Activar micrófono». Pulsa «Permitir».
- Si lo bloqueaste: icono del candado junto a la dirección → Micrófono → Permitir, y recarga.
- En Mac, si no oye nada: Ajustes del Sistema → Privacidad y seguridad → Micrófono → activa tu navegador.

## Tus datos

Se guardan en el navegador de este Mac. Si cambias de navegador o borras los datos del sitio, empiezas de cero: usa **Perfil → Descargar copia** de vez en cuando.
