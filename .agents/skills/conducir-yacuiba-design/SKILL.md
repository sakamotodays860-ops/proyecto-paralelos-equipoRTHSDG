---
name: conducir-yacuiba-design
description: Define and review the visual, interaction, accessibility, geographic fidelity, and asset standards for the CONDUCIR YACUIBA 3D driving simulator. Use for simulator UI, urban scenes, vehicles, road signs, HUD, motion, and visual QA; do not use it to assert unverified local geography or traffic law.
---

# CONDUCIR YACUIBA 3D — Design and implementation rules

Use this skill when preparing or building the simulator's visual system. It
records project decisions that prevent a driving-education product from
drifting back into an arcade racer or presenting guesses as local facts.

## Product truth

- This is a driving education simulator. Treat safe comprehension and road
  awareness as the primary outcomes; scores and rewards are supporting
  feedback, never incentives for speed or risk.
- Keep three evidence labels distinct in maps and assets: **verificado**,
  **aproximado** and **simulado**. Never label a procedural scene, generated
  image, or unverified map feature as a real Yacuiba photograph or fact.
- Do not invent street names, alignments, access, lane directions, signs,
  speed limits, landmarks, or right-of-way rules. Record provenance and date
  for each imported or field-verified fact. Escalate missing evidence instead
  of filling it in silently.
- Treat local traffic law as reviewed educational content with a source and
  review date. A game hint is not an official legal ruling or certification.

## Visual direction

- Build a calm, legible civic learning tool with a recognizable Yacuiba
  identity grounded in verified local references. Remove the incumbent
  futuristic racing look progressively, only within an approved phase.
- Derive colors, materials, vegetation, architecture, and light from licensed
  photos, field references, or cited public data. Keep road markings and
  traffic signs faithful to an authoritative, reviewed reference.
- Use color for information first. Keep a restrained, readable interface;
  avoid decorative glow, excessive gradients, rows of generic cards, fake
  dashboards, and ornamental map details without a learning purpose.
- Use a clear type hierarchy, readable Spanish copy, generous spacing, and
  contrast that survives sunlit and low-quality displays. Never encode a
  warning or state by color alone.
- Use realistic proportions and restrained materials for vehicles and streets.
  Do not reproduce manufacturer badges or identifiable protected designs
  without permission. Store a license and source record for every external
  model, font, texture, photo, and sound.

### Semirealistic geographic world — Fase 3

- The approved target is a semirealistic 3D driving simulation whose road
  network and building footprints come from documented geographic data. It
  is not a photorealistic replica and must not drift into a futuristic racer,
  toy-like cartoon, or generic foreign city.
- Build visual road surfaces and building masses from the mapped geometry.
  Preserve source feature IDs and make estimated width/height/material choices
  explicit in metadata and UI. Procedural styling may fill appearance only;
  it must not invent street topology, building footprints, traffic-control
  locations, landmarks, vegetation positions, or traffic rules.
- Do not copy regulatory signs from a foreign visual reference. Place a sign,
  signal, crossing, lamp, tree, or barrier only when a mapped or reviewed
  position exists; otherwise leave the area unmarked or put the synthetic
  asset in a clearly separated asset preview.
- Use a neutral daylight setup for readable first prototypes, moderate
  shadows, roughness-based materials, and original generic façades. No
  imported city imagery or unlicensed satellite tiles as textures.
- Keep WGS84 input, projected metre geometry, local Three.js frame, road
  network, render meshes, and collision proxies as separate data layers. The
  world origin stays close to the active corridor and the local axis/sign
  convention is covered by coordinate tests.
- A geographic prototype is not a finished or safety-validated route. Show
  OSM attribution and source uncertainty in the view, use only mapped route
  geometry, and keep unknown lane widths, limits, signals, heights, and turns
  unavailable rather than converting them into legal facts.

## Learning UX and accessibility

- Keep the driving HUD stable and peripheral. During vehicle motion, show only
  information needed for the next safe action; place explanations, scores,
  infractions, and rewards in stopped or post-drive states.
- Make controls keyboard-operable, provide visible focus, meaningful labels,
  scalable text, high contrast, and a reduced-motion mode. Pair audio cues
  with visual or text alternatives.
- Make lessons, practice, and assessment states explicit. Do not imply that a
  practice score is a real driving license or official examination.
- Motion must explain state or confirm an action. Avoid camera shake, forced
  camera motion, flashing, countdown pressure, and animation that competes
  with steering. Honor `prefers-reduced-motion`.

## 3D, assets, and performance

- Keep map coordinates and simulation state independent of Three.js scene
  objects. Convert verified geographic data through one tested transform and
  keep the scene near a local origin.
- Prefer GLB/glTF assets with documented scale, origin, units, license,
  collision proxy, and loading/disposal owner. Use instancing for repeated
  geometry only when appearance and lifecycle remain correct.
- Preserve quality profiles and measure draw calls, frame time, memory, and
  load size before optimization. Use level of detail, chunked loading,
  shared materials, and compressed assets where measurements justify them;
  do not quietly reduce visual quality to hit a target.
- Dispose geometries, materials, textures, and renderer resources when a
  scenario or vehicle is unloaded. Keep simulation tick rate separate from
  render frame rate.

## HUD and scene content

- Design the requested speedometer, verified speed limit, turn indicators,
  gear, navigation, minimap, and score/violation/reward feedback as separate
  components with explicit visibility states.
- Show a speed limit only when the active road segment has a verified source.
  Otherwise label it unavailable; never substitute a guessed value.
- Mark map confidence and route progress without drawing attention away from
  the road. The instructor should use short audio/visual prompts and defer
  longer instructions until safe pauses.

## Visual QA and asset provenance

- Keep Playwright visual/browser checks separate from Node unit tests. Capture
  menu, route selection, active HUD, stopped lesson, and assessment states at
  representative desktop and narrow viewports as those screens are built.
- Check navigation, keyboard focus, console/page errors, WebGL context,
  reduced motion, legibility, and screenshot changes. A mocked API response
  proves only the browser surface; report backend integration separately.
- Maintain an asset manifest with source URL/creator, capture or download
  date, license/permission, attribution text, derivative status, and in-game
  use. Do not use map tiles or street-view imagery as unrestricted textures.

## Stage boundaries

- During Fase 0, audit and document only. Do not rebuild scenes, replace
  screens, fabricate geography, or add asset/tool dependencies.
- Before a route is modeled, verify its stops and road graph against current
  geodata plus local/official reference; record gaps and get review for
  traffic-law content.
- Before a new visual system is coded, use the approved design direction and
  assets. Keep changes incremental, preserve existing functionality, and
  validate at each implementation gate.
