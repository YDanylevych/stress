#!/bin/sh
# Zažene Firebase emulatorje (Auth + Firestore), ustvari testnega uporabnika in Vite.
# Enako kot `npm run dev`, le da vse posluša na 0.0.0.0, da je dosegljivo iz Windows/macOS.
set -e

DATA_DIR=.firebase/emulator-data
IMPORT=""
# Uvozimo podatke samo, če izvoz že obstaja (ob prvem zagonu ga še ni)
if [ -f "$DATA_DIR/firebase-export-metadata.json" ]; then
	IMPORT="--import=$DATA_DIR"
fi

exec npx firebase emulators:exec \
	--config firebase.docker.json \
	--only auth,firestore \
	--project demo-stress \
	$IMPORT \
	--export-on-exit="$DATA_DIR" \
	--ui \
	"npm run emulators:seed && npx vite --host 0.0.0.0 --port 5173 --strictPort"
