# Mystery Files: cinematic upgrade

Audit and plan, 26 December 2026. Work happens on the `cinematic` branch. `main` stays as the live game until Kristen approves the merge.

## 1. Audit

### Keep as it is

- The game logic is separate from the 3D code. `engine.js`, `story.js`, `cast.js` and `cases.js` never touch Three.js, so the look can change without breaking the rules.
- Tests cover 9,000 generated cases and all six chapters. Each has exactly one culprit.
- Saves live under one key, `mystery-files:v1`: story progress, daily streak, scores and settings.
- One shared 3D world (`world.js`) with picking, camera moves, room panning and pinch zoom.
- Fallbacks for reduced motion and for devices without WebGL.

### Problems found

| Where | Problem | Fix in phase |
|---|---|---|
| `world.js`, `rooms.js`, `bust.js` | Memory leak. `dispose()` frees shapes but not materials, textures or shadow maps. Measured: textures go 39, 58, 77 over three passes through the six scenes. | 2 |
| All of `src/three` | Everything is built from about 336 code shapes. No model files, no scanned textures, no level of detail. This is why it looks like a cartoon. | 2 to 4 |
| `bust.js` | Heads are deformed spheres. No skeleton, no face shapes, no skin detail. It has to be replaced, not recoloured. | 3 |
| Lighting | One studio environment for every scene. No colour grading, ambient occlusion or bloom. | 2 |
| `vite.config.js` | Everything is packed in one 3.6 MB HTML file. Real models cannot ship that way. | 2 |
| `Story.jsx` | Clues are written out for the player, the hint circles the exact spot, and each witness gives up everything after one correct challenge. Little reasoning is needed. | 5, 6 |
| `cases.js`, `engine.js` | Endless suspects have no motive, job or link to the crime. | 6 |
| `audio.js` | All sound is synthesised, and there is no volume control, only on and off. | 7 |
| Testing | Never run on a real iPhone or in Safari. | 8 |

### Load per scene now (phone size)

The six scenes draw 2,000 to 22,000 triangles in 33 to 78 draw calls. The phone targets below allow far more detail than that.


## 2. Things in the brief that conflict

1. **Medical examiner reports.** Nobody dies or is hurt in any of the six chapters. They are all thefts. The brief also says to preserve every storyline. Proposal: a police surgeon's short report on a minor injury where it fits (a cut hand from the cabinet glass, for example), and no deaths.
2. **Tone.** The writing is dry and funny. The new look is a serious thriller. Proposal: keep plots, names and personalities, and rewrite the surface text to be drier and darker. Kristen approves chapter 1 before the rest change.
3. **CCTV, phones and text messages.** The stories feel old-fashioned but no year is stated, and the 1961 car is in a museum. Setting the game in the present day works without changing a plot.
4. **Coat colours.** The puzzle needs red, blue, green and yellow coats to stay easy to tell apart. They become burgundy, navy, bottle green and mustard, tested under the new grading and for colour blindness.
5. **Endless and daily suspects.** These are random combinations, not the twelve cast members. They need a kit of realistic parts (heads, hair, hats, coats) that fits together, built alongside the cast.
6. **Two kinds of realism.** Film-level people and smooth play on an iPhone in Safari pull against each other. The aim is the look of a good modern console-style game, not footage of real actors.

**Decided by Kristen on 26 December 2026:** no deaths anywhere. The writing goes darker, chapter 1 first for her approval. The blocked asset sites are to be opened, which has to be done in her own account settings; they were still closed when last checked that day.

**Decided by Kristen on 30 December 2026:** the six stories become Nigerian youth mysteries with some pidgin, told as seriously as a thriller. The twelve names stay. Each chapter's script is approved before it goes in the game. Chapter 1, "Who thief my wazza?", is approved and in. The game now opens with an 18 and over notice.

## 3. Assets

### Can be used now

| Source | What it gives | Licence |
|---|---|---|
| MakeHuman | Human bodies and faces, 1,280 shape targets, skeletons, expressions | CC0 for the bundled assets. MPFB, its Blender add-on, to be checked before use. |
| Khronos sample assets | Leather sofa, chairs, lamps, teacup, watch, broken glass | CC0 or CC BY 4.0, checked per model. Logos removed. |
| `@pmndrs/assets` | Environment maps | CC0 |
| Blender 5.3 | Modelling, baking, rigging, export and compression | Tool only |

### Blocked by this session's network settings

- Photographic skins, hair and clothes: `files.makehumancommunity.org`
- Scanned wood, leather, fabric, brick, furniture: `dl.polyhaven.org`, `api.polyhaven.com`, `ambientcg.com`
- Recorded sound: `freesound.org`

Without photographic skin and scanned materials, the result will be better but not photorealistic.

Every asset used gets a line in `CREDITS.md` with its author, source and licence. Nothing goes in without one.

## 4. Technical design

- **Stay on** React, Tailwind, JavaScript and Three.js. No rewrite.
- **Build:** normal Vite chunks. Three.js, each chapter and each character load when needed.
- **Models:** GLB with Meshopt geometry and KTX2 textures, made by scripts in `tools/` so they can be rebuilt.
- **Quality levels:** high, medium and low, picked by measured speed and changeable in settings.
- **Asset manager:** one loader that shares, counts and frees models, so nothing loads twice or leaks.
- **Rendering:** baked light for rooms, one live shadow light, light grading in one pass. Ambient occlusion and depth of field on high only.
- **Palette:** charcoal, black, dark walnut, muted green, burgundy for accents.
- **Saves:** same key. New fields only. A test loads today's save and checks nothing is lost.

### Targets for a phone

| Measure | Target |
|---|---|
| First download | under 6 MB |
| Each chapter | under 12 MB more |
| Triangles on screen | under 250,000 |
| Draw calls | under 150 |
| Texture memory | under 150 MB |
| Speed | 30 frames a second or more on Kristen's phone |

## 5. How reasoning will work

- Finding evidence no longer states the conclusion. A document says "grey fibre, wool, dyed green". The player decides whose coat that is.
- The board holds photos, documents and statements. Strings carry a meaning: places someone, contradicts, belongs to, happened before.
- A theory needs a culprit plus proof of three things: they were there, they could do it, and somebody's statement is false.
- Plain code checks the theory against the chapter's facts. No AI decides guilt.
- Feedback names the weak part without naming the culprit: "Nothing on your board places this person at the gallery after nine."
- Tests prove each chapter has one valid theory, that no chapter can become impossible, and that random guessing fails.

## 6. Phases

Each phase is one or more commits on `cinematic`, with its own tests and a private preview link. A phase is finished when its check passes.

1. **Audit and plan.** This document.
2. **Office and foundations.** Fix the leak, new build, asset manager, quality levels, grading. Walnut desk, banker's lamp, leather chair, rain on the glass, skyline, folders, papers, coffee, magnifier, wall board. *Check:* three passes through every scene with no growth in memory, and old saves load.
3. **Characters.** One character first (Viktor), then stop for approval on a real phone. Then the other eleven and the kit for generated suspects. *Check:* a likeness sheet of all twelve, and every puzzle trait readable at line-up size.
4. **Crime scenes.** One room at a time in chapter order, with walk points, zoom, objects to pick up and evidence to revisit. *Check:* every clue can be reached by touch, and each room meets the targets.
5. **Evidence and board.** Document designs, reference numbers, one shared timeline per chapter, pinning, strings, notes, timeline. *Check:* a test compares every time, name and number across all documents in a chapter.
6. **Interrogations and deduction.** Branching questions, pressure and trust per character, follow-ups that depend on evidence, theory checking, motives for endless suspects. *Check:* automated play through every branch.
7. **Sound and transitions.** Recorded ambience and effects, separate volume sliders, scene transitions, optional voices. *Check:* measured levels, and sliders saved.
8. **Optimise and test.** Real iPhone and Android, desktop browsers, accessibility, long sessions. *Check:* the targets above.
9. **Release.** Merge to `main` only when Kristen says so. The old version stays one click away in Vercel.

### Phase 2 results

- The office is a real model (about 115,000 triangles, 45 draw calls) with light baked in Blender. Only the lamp's beam is live.
- Tapping the lamp switches it on or off, the phone opens the daily case and the folder opens the story.
- The single 3.6 MB file is now split: the interface loads first, then the 3D code and the office.
- The memory leak is fixed. Textures in memory stay at 56 over three laps of all six rooms and an interview. The live version climbs from 39 to 77.
- Every screen has a layout for small phones, phones on their side, tablets, laptops and wide monitors. Controls keep clear of notches, and the view reframes when a phone is turned.
- Moved to Phase 5: the zoom into the investigation board, because it needs the real board behind it.
- Not done: texture compression to KTX2. WebP keeps the download small but uses more graphics memory. To be decided after a test on a real iPhone.

### Phase 3 results

- All twelve people are realistic models with turning heads, moving eyes, blinking, speech and stress. Kristen approved Viktor on 31 December 2026 and asked for a mix of skin tones, several of them dark-skinned Nigerians.
- Every hair, hat, glasses, neck, beard and coat trait is unchanged, because the clues depend on them.
- Line-ups use stored police photos, so a full model is only downloaded for an interview or a confession.
- Any character can be checked by adding `#meet-viktor` (or another name) to the link.
- The invented suspects in daily and endless cases are photographs too: ten people in layers, put together for each case. Each hair and beard layer is checked against its colour word, because colour is a clue.

### Phase 4 results

- All six stories are the ones Kristen approved on 30 December 2026. Chapter 3 has five suspects, the others six. No culprit can be named for certain until at least one lie is caught.
- Six new scenes: house party, hotel kitchen, Tunde's flat, boys' room, Percy's compound and the campus computer lab. Each is one model with its light baked in Blender, drawn at about 60,000 to 100,000 triangles.
- The detective turns but does not walk, so surfaces that can never be seen are left out and the detail goes to what is close.
- Every clue was measured for how much of it can be seen from where the detective stands. The lowest is 60 percent, behind a ladder.
- Only one scene is on the graphics card at a time. If a scene cannot be downloaded, a plain room takes its place so the case can still be solved.
- The daily and endless cases have 24 new stories and mostly Nigerian names.
- Not done: walk points. Turning, zoom and hints cover every clue for now.

### Phases 5 and 6, first chapter

Kristen played the preview on 31 December 2026 and found the search unclear and the mysteries too easy. She approved a new version of chapter 2 as the test for the rest.

- **Search:** the detective steps up to six places. The box, wrapping, pot, drawer, fridge and cold room open. A torch follows the finger, uncovered clues catch the light, and hints go from a nudge to the exact spot.
- **Clues are not explained.** The player gets what is seen, never what it means.
- **Questions:** seven people. Two lie for reasons that have nothing to do with the theft, and one of those lies needs two clues. Showing people useless things makes them stop talking for a while.
- **Case:** times sort themselves into one clock. Crossing people out gives no feedback.
- **Accusation:** who, why and when, then an argument in four steps. A near miss is free. With one badge left he never confesses.
- `src/chickwizz.js` holds the script and the truth about each suspect. `npm test` proves that only one person fits, that no single clue leaves fewer than three people, and that everything needed can be found.
- Next: the other five chapters, if this one works on real players.

## 7. Protection

- Nothing is pushed to `main` until the final approval.
- Vercel publishes only `main` to the public link. Branches get separate preview links.
- A `v1-live` branch marks today's live version.
