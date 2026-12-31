#!/bin/sh
# Packs one built character for the web. Usage: pack_people.sh NAME BUILT_DIR GLTF_TRANSFORM
O="$(dirname "$0")/../src/assets/people"; mkdir -p "$O"; cp "$2/$1"_*.webp "$O/"
"$3" meshopt "$2/$1_raw.glb" "$O/$1.glb" --level high --quantize-position 16 --quantize-normal 10 --quantize-texcoord 14
