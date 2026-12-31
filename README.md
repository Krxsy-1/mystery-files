# Mystery Files

A 3D detective game by Frame by Kris, built with React, Tailwind CSS, JavaScript and Three.js.

**[Play it here](https://mystery-files-pearl.vercel.app)**

![The detective's desk](docs/desk.jpg)

| Search the scene | Catch the lie | Name the culprit |
|---|---|---|
| ![](docs/scene.jpg) | ![](docs/interview.jpg) | ![](docs/lineup.jpg) |

## Modes

- **Story:** six chapters about a thief called the Magpie. Search a 3D scene, question two witnesses, then pick from a line-up.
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
- `src/three/rooms.js`, `src/three/props.js`: crime scenes, furniture, evidence and keepsakes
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

## Build a character

Recipes are in `tools/people.py`. After changing anyone, run `tools/photos.py` to retake the police photos. `tools/human.py` puts the parts together and `tools/pack_people.sh` shrinks the result.

## Rights

Third-party work is listed in `CREDITS.md`.

The Frame. by Kris name, logo and logo animation belong to Frame by Kris.
