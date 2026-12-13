#!/bin/bash
# Lanzador para macOS: doble clic para abrir la app en el navegador.
# La primera vez instala las dependencias (necesita Internet y unos minutos).
cd "$(dirname "$0")" || exit 1

if ! command -v npm >/dev/null 2>&1; then
  echo ""
  echo "Falta Node.js. Instálalo una sola vez desde https://nodejs.org (botón «LTS»)."
  echo "Después, vuelve a hacer doble clic en este archivo."
  open "https://nodejs.org/es/download" 2>/dev/null
  read -r -p "Pulsa Enter para cerrar esta ventana."
  exit 1
fi

# Instala la primera vez y también cuando una actualización de la app añade piezas nuevas
# (package-lock.json más reciente que la última instalación).
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "Instalando lo necesario (la primera vez o tras una actualización)…"
  npm install || { read -r -p "La instalación falló. Pulsa Enter para cerrar."; exit 1; }
fi

echo ""
echo "Abriendo la app en http://localhost:5173 …"
echo "Deja esta ventana abierta mientras practicas. Para cerrar la app: Ctrl + C o cierra la ventana."
echo ""
npm run dev -- --open
