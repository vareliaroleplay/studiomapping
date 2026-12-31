# XSTUDGT 3DMPPING — v1.1.0

A browser-based 3D mapping workspace for GTA San Andreas SA-MP / open.mp workflows.
Built with React, Three.js and Vite.

## Quick start

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Quality checks

```bash
npm test
npm run build
```

## GitHub + Vercel (one-time setup)

1. Create a GitHub repository, for example `xstudgt-3dmpping`.
2. Extract this ZIP and upload **the contents of this folder** to the repository root. `package.json`, `index.html`, `src/`, and `vercel.json` must be directly at the root.
3. In Vercel choose **Add New → Project**, then import the GitHub repository.
4. Select Vite (or configure manually):
   - Install: `npm install`
   - Build: `npm run build`
   - Output: `dist`
5. Deploy. Later pushes to the connected production branch trigger new deployments.

The included GitHub Actions workflow runs tests and a production build on pushes and pull requests.
Never commit `.env` files or private API keys. The current AI panel is local rule-based functionality and does not need an API key.

## Included editor functionality

- Three.js 3D viewport with orbit, zoom, lighting, grid and transform gizmo.
- Scene list with search, selection and visibility toggles.
- Object properties: name, model ID, position, rotation, scale, color and lock.
- Add generic objects, doors and glass panels; duplicate and delete.
- Undo/redo history and keyboard shortcuts.
- Save project locally and download an XSTUDGT JSON project file.
- Open XSTUDGT JSON and import supported numeric Pawn object creation calls.
- Export visible scene items as basic `CreateObject` Pawn statements.
- Local rule-based assistant commands for simple scene edits and room blockouts.
- Schematic coordinate planner for rough placement.

## Baru di 1.1.0

Klik object di viewport (Shift+klik untuk multi-pilih), snap, gandakan berpola, autosave, export streamer + offset.

## Supported Pawn import

The importer recognizes simple calls with numeric literals:
- `CreateObject(modelid, x, y, z, rx, ry, rz)`
- `CreateDynamicObject(modelid, x, y, z, rx, ry, rz, ...)`
- `CreatePlayerObject(playerid, modelid, x, y, z, rx, ry, rz)` only when the player argument is present; the model and transform arguments must be numeric.

Line and block comments, whitespace, multiline calls, signed numbers and scientific notation are handled. Expressions, macros, variables, includes, custom wrappers, material calls, attachments, interior/virtual-world semantics and streamer-specific behavior are not fully parsed. Export is basic `CreateObject` output and is not a lossless round trip.

## Important scope and asset limitations

This is a usable editor foundation, **not a complete GTA San Andreas production mapping suite**. The World tab is a schematic coordinate planner, not an accurate in-game map or terrain. Scene geometry uses generic Three.js primitives, not the actual GTA model library. No Rockstar game assets, verified object database, collision/terrain dataset, full Pawn compiler, cloud accounts, multiplayer collaboration, or hosted LLM endpoint are bundled.

To reach production parity with a dedicated GTA map editor, the next work requires legally sourced/verified model previews and metadata, calibrated world-coordinate data, complete SA-MP/open.mp serialization adapters, runtime validation in-game, and a secure server-side AI integration. Do not treat the schematic map or guessed model IDs as authoritative.

## Troubleshooting

- **Vercel build fails:** confirm `package.json` is at repository root and Node.js is set to 20 or newer.
- **Blank page:** inspect browser console and Vercel build logs; check that dependencies installed successfully.
- **Pawn import finds no objects:** only the supported numeric creation-call forms above are recognized. Dynamic expressions and macros are skipped.
- **Object looks like a cube:** expected in this build; real GTA mesh previews are not included.
