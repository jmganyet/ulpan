#!/usr/bin/env bash
# Puja Bereixit a lamaquinadepensar.com/web/bereixit/, darrere la porta del WordPress (mu-plugin maquina-presentacions.php
# del repositori lamaquinadepensar-nou): amb la sessió de WP s'obre; sense, surt el QR per aprovar-ho des del mòbil.
# - La pàgina, el contingut, l'àudio, el pòdcast i el service worker: ~/bereixit/ del servidor (fora del web; passen per PHP).
# - Els estàtics (.js, .css, imatges, lletres): files/web/bereixit-e-<aleatori>/ (públics, nginx els serveix sense PHP).
# Ús: scripts/desplega-lmdp.sh   (només quan l'autor ho demana)
set -euo pipefail
cd "$(dirname "$0")/.."

R=$(ssh maquina 'ls -d files/web/bereixit-e-* 2>/dev/null | head -1 | sed "s#.*/bereixit-e-##"')
[ -n "$R" ] || R=$(python3 -c 'import secrets; print(secrets.token_hex(6))')
EST="/bereixit-e-$R/"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

BASE=/web/bereixit/ ESTATICS="$EST" npx vite build --outDir "$TMP/web" --emptyOutDir
# El service worker es demana sense extensió: un .js aniria a nginx i no passaria per la porta.
sed -i '' "s#register('/web/bereixit/sw.js'#register('/web/bereixit/sw'#" "$TMP/web/index.html"
grep -q "register('/web/bereixit/sw'" "$TMP/web/index.html" || { echo "No he trobat el registre del service worker"; exit 1; }

mkdir -p "$TMP/privat" "$TMP/public"
for f in index.html manifest.webmanifest sw.js contingut audio podcasts; do mv "$TMP/web/$f" "$TMP/privat/"; done
mv "$TMP/web/"* "$TMP/public/"

ssh maquina "mkdir -p bereixit files/web/bereixit-e-$R"
rsync -az --delete "$TMP/public/" "maquina:files/web/bereixit-e-$R/"
rsync -az --delete "$TMP/privat/" "maquina:bereixit/"
echo "https://lamaquinadepensar.com/web/bereixit/"
