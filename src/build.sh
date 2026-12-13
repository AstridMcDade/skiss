#!/bin/sh
# Rebuilds skiss.js from the parts in this folder. Run from anywhere: sh src/build.sh
cd "$(dirname "$0")"
{ echo "/* Skiss — built from the parts in src/. Edit those, then run: sh src/build.sh */"; echo "(()=>{"; cat a-core.js b-paint.js c-layers.js d-ui.js e-input.js f-cut.js g-start.js; echo "})();"; } > ../skiss.js
