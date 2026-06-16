# Geospatial Model Visualizer

A browser-based 3D viewer for **geo-referenced OBJ models**, built with [three.js](https://threejs.org/), TypeScript and Vite.

It was built to display underground mine surveys (ramps and galleries) whose vertices are stored in **UTM coordinates**, and to place markers at real-world UTM positions on top of those models.

## How it works: UTM in a WebGL scene

The models are geo-referenced in **UTM** (e.g. `easting 691,220 · northing 4,184,041 · altitude 711`), so their vertices live ~4,000,000 units from the origin. That distance causes two *separate* issues — worth distinguishing — plus an axis mismatch:

- **Framing** (not the hard part) — with the camera at the origin the model is just off-screen. This is purely a camera concern: pointing the camera at the data (Zoom All) makes it visible.
- **Float32 precision** (the real one) — OBJ vertices are stored in a `Float32Array`, and at ~4.18M the float32 step is ~0.5 m, so detail is already quantised on load. Worse, the GPU computes `modelView × position` in 32-bit floats: bringing a ~4M point near the camera subtracts two huge numbers (catastrophic cancellation), so geometry **jitters/swims while navigating** and z-fights. **Moving the camera does not fix this** — only moving the data near the origin does.
- **Axis convention** — survey/GIS data is **Z-up** (Z = elevation); three.js is **Y-up**.

The viewer solves the last two:

- **Floating origin** — every coordinate is expressed relative to a shared offset so rendered vertices sit near `(0, 0, 0)`, where float32 has millimetre precision:

  ```
  scene = UTM − sceneUTMOffset − globalUTMOffset
  ```

  The **same** offset is applied to every model and marker, so their relative positions are preserved exactly. `globalUTMOffset` is an optional fixed origin from the environment; otherwise `sceneUTMOffset` is derived from the loaded models (the per-axis minimum of their origins).

- **Axis swap** — a single rotation `(x, y, z) → (x, z, −y)` applied when `VITE_MODELS_UP_AXIS=Z`. UTM values stay **raw** throughout the math; the rotation is applied only when mapping to scene space (and once to the geometry for display), so conversions round-trip exactly.

Both directions live in `UTMCoordinates` (`src/UTMMesh.ts`): `toSceneCoordinates()` and `fromSceneCoordinates()`.

## Features

- Load one or more OBJ models from environment-configured URLs.
- Per-model controls: visibility, **zoom to model**.
- **Zoom All** and **Top-Down View** (orthographic).
- **Scene UTM Offset** panel: inspect the active offset and override it.
- **Scene markers**: type a UTM coordinate and drop a marker at the correct location on the model.
- Orbit / pan / zoom navigation with damping.

## Tech stack

- **three.js** `0.184` — rendering, `OBJLoader`, `OrbitControls`
- **TypeScript** `6`
- **Vite** `8` — dev server / bundler
- **Vitest** `4` — unit tests
- **Biome** — lint & format

## Requiriments

- pnpm `10`
- OBJ models placed at public/models

## Getting started

Place your OBJ models at public/models.
Set the values at .env pointing at your OBJ files (check .env.example). Then install dependencies and start the dev server.

```bash
pnpm install
pnpm dev          # start the dev server
```

Then open the URL printed by Vite.

### Other scripts

```bash
pnpm build         # type-check + production build
pnpm preview       # serve the production build
pnpm test          # run unit tests
pnpm test:coverage # run tests with coverage
pnpm lint          # Biome check
pnpm format        # Biome format
```

---

## Configuration

Configuration is read from environment variables (see `.env.example`). Copy it to `.env`:

| Variable                 | Description                                                                                 | Example                       |
| ------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------- |
| `VITE_MODELS`            | Comma-separated list of OBJ URLs (served from `public/`).                                   | `/models/a.obj,/models/b.obj` |
| `VITE_MODELS_UP_AXIS`    | Up axis of the source data: `Y` (default) or `Z` for GIS/Z-up.                              | `Z`                           |
| `VITE_GLOBAL_UTM_OFFSET` | Optional fixed UTM origin `easting,northing,altitude`. Empty/`0,0,0` → derived from models. | `691220.11,4184041.77,0`      |

Models live under `public/models/` and are served from the site root (`/models/...`).

---

## Architecture

| File                    | Responsibility                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `src/main.ts`           | Bootstraps the scene, render pipeline, loads models, initialises the UTM offset and the UI.                                  |
| `src/config.ts`         | Reads and parses environment configuration.                                                                                  |
| `src/scene.ts`          | The `THREE.Scene`, the `modelContainer`, lighting and grid; marker creation.                                                 |
| `src/renderPipeline.ts` | Renderer, perspective + orthographic cameras, `OrbitControls`, framing helpers (`zoomAll`, `zoomModel`, `frameTopDownView`). |
| `src/modelLoader.ts`    | Loads OBJ files into `UTMMesh` instances.                                                                                    |
| `src/UTMMesh.ts`        | The geospatial core: `UTMCoordinates`, `UTMMesh`, the offsets, and offset initialisation.                                    |
| `src/ui.ts`             | The `lil-gui` control panel.                                                                                                 |

### How a model is placed

1. `UTMMesh` computes the geometry's bounding-box centre (in raw UTM), stores it as `utmOrigin`, and re-centres the geometry to its local origin.
2. If the data is Z-up, the geometry is rotated to Y-up for display.
3. On the first matrix update, the mesh positions itself at `utmOrigin.toSceneCoordinates()`. A dirty flag (`offsetNeedUpdate`) avoids recomputing every frame; `makeModelOffsetsDirty()` re-triggers it when the offset changes.

---

## Testing

Unit tests focus on the deterministic, bug-prone geospatial math (`src/tests/UTMMesh.test.ts`):

- UTM ↔ scene conversion with offsets, for both Y-up and Z-up.
- Exact round-tripping (`fromSceneCoordinates` is the inverse of `toSceneCoordinates`).
- `UTMMesh` re-centring and rotation.
- Offset initialisation from model origins.

```bash
pnpm test
```
