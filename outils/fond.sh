#!/bin/bash
# Fond de carte des communes d'un département (tracés IGN, Licence ouverte) : outils/fond.sh 31 haute-garonne
set -e
cd "$(dirname "$0")/.."; [ -s "cartes/$1.json" ] && exit 0
T=$(mktemp -d); curl -sf -m 60 -o "$T/c.geojson" "https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements/$1-$2/communes-$1-$2.geojson"
npx --yes mapshaper "$T/c.geojson" -simplify weighted 12% keep-shapes -clean -o format=topojson quantization=8000 "$T/t.json"
mkdir -p cartes; python3 - "$T/t.json" "cartes/$1.json" <<'PY'
import json,sys
t=json.load(open(sys.argv[1]));g=next(iter(t["objects"].values()))["geometries"]
json.dump(dict(t=t["transform"],arcs=t["arcs"],pays=[dict(n=x["properties"]["nom"],a=x["properties"]["code"],p=x["arcs"] if x["type"]=="MultiPolygon" else [x["arcs"]]) for x in g if x.get("arcs")]),open(sys.argv[2],"w"),ensure_ascii=False,separators=(",",":"))
PY
