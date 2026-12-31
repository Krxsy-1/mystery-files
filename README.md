# Mystery Files

A 3D detective game by Frame by Kris, built with React, Tailwind CSS, JavaScript and Three.js.

**[Play it here](https://mystery-files-pearl.vercel.app)**

![The detective's desk](docs/desk.jpg)

| Search the scene | Catch the lie | Name the culprit |
|---|---|---|
| ![](docs/scene.jpg) | ![](docs/interview.jpg) | ![](docs/lineup.jpg) |

## Modes

- **Story:** six mysteries from Nigerian youth life, told as seriously as murder cases, and linked by an anonymous page called The Magpie. Search a 3D scene, question two witnesses, then pick from a line-up. Some of the talk is in pidgin. For players aged 18 and over.
- **Daily case:** one case a day, the same for everyone, with a streak.
- **Endless cases:** generated cases against the clock, with ranks and high scores.

## Run it

Needs Node 22 or newer.

```
npm install
npm run dev      # play locally
npm run build    # writes the site to dist
npm test         # checks 9,000 generated cases and all six chapters
```

## Where things are

- `src/story.js`, `src/cast.js`: the six chapters and the twelve recurring characters
- `src/Story.jsx`: story mode (scene, witnesses, line-up, newspaper)
- `src/three/world.js`: the 3D stage, camera, picking and lighting
- `src/three/office.js`: the detective's office, its baked light, the lamp, the rain on the glass and the film finish
- `src/three/assets.js`: loads 3D files and textures once and shares them
- `src/assets/`: the packed 3D files
- `tools/`: the Blender and Python scripts that make them
- `src/three/bust.js`: 3D suspects and their mugshots
- `src/three/scene.js`: loads a crime scene with its baked light
- `src/three/rooms.js`, `src/three/props.js`: where the evidence lies, and the evidence and keepsakes themselves
- `src/Deep.jsx`, `src/chickwizz.js`: the harder kind of chapter (close-ups, torch, case board, argument) and its script
- `src/faces.js`: puts the daily and endless suspects together from photographed layers
- `src/engine.js`, `src/cases.js`: generated cases for daily and endless modes
- `src/audio.js`: sound effects, voices, rain and music (Web Audio, no files)
- `src/storage.js`: progress, scores and settings (localStorage)
- `src/Intro.jsx`, `src/brand/`: the Frame. opening animation and traced logo
- `src/Portrait.jsx`: drawn portraits, used only where 3D is not available

## Rebuild the office

Needs Python with `bpy`, `numpy`, `opencv-python-headless`, `Pillow` and `OpenEXR`. The bake takes about 30 minutes on two processor cores.

```
python3 tools/textures.py TEX
python3 tools/office.py TEX BAKE bake
python3 tools/skyline.py skyline.webp
python3 tools/pack.py TEX BAKE skyline.webp src/assets/office
npx @gltf-transform/cli meshopt BAKE/office_raw.glb src/assets/office/office.glb --level high --quantize-position 16
```

## Rebuild the crime scenes

Needs `pyoidn` as well, which cleans up the light. Each scene takes about 7 minutes. The rooms are described in `tools/rooms.py`.

```
python3 tools/textures_scenes.py TEX
python3 tools/scenes.py TEX BAKE kitchen preview   # a quick picture
python3 tools/scenes.py TEX BAKE kitchen bake
python3 tools/pack_scenes.py TEX BAKE src/assets/scenes path/to/gltf-transform kitchen
```

## Build a character

Recipes are in `tools/people.py`. After changing anyone, run `tools/photos.py` to retake the police photos. `tools/human.py` puts the parts together and `tools/pack_people.sh` shrinks the result.

## Rights

Third-party work is listed in `CREDITS.md`.

The Frame. by Kris name, logo and logo animation belong to Frame by Kris.

## Rebuild the daily and endless suspects

Ten people, each photographed in layers: face, clothes, hair, beard, glasses and hats. `tools/extras.py` holds the recipes.

```
python3 tools/human.py m0a DATA PACKS EXTRAS        # repeat for m0 to m4 and f0 to f4, looks a to d
EXTRAS=EXTRAS npx vite --config tools/layers/vite.config.js
python3 tools/layers/shoot.py src/assets/faces
```
