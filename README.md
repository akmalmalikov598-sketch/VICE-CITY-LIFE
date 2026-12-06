# VICE CITY LIFE

A small original open-world 3D browser-game starter built with Three.js and Vite. It is inspired by the broad open-world city-game genre; it does not contain GTA assets, maps, characters, logos, or other proprietary content.

## Run locally

1. Install Node.js 18 or newer.
2. Open this folder in a terminal.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite.

## Build

```bash
npm run build
```

The production site is generated in `dist/`.

## Deploy to Render

1. Push this folder to a GitHub repository.
2. In Render, choose **New → Static Site** and connect the repository.
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Deploy.

## Controls

- `W A S D`: walk / drive
- `E`: enter or leave a nearby car
- `F`: interact / start mission
- `Space`: jump
- `Shift`: run
- `R`: reset the current car
- Mobile: use the on-screen buttons

## Current prototype features

- Procedurally arranged 3D city blocks, roads, windows, trees and a waterfront
- Third-person player movement and follow camera
- Drivable vehicles
- Pedestrians with simple wandering behavior
- A starter mission and cash counter
- Basic wanted level and police chase / jail loop
- Responsive HUD and touch controls

This is a prototype foundation, not a finished commercial-scale open world. Advanced systems such as interiors, persistent accounts, multiplayer, realistic vehicle physics, full NPC dialogue, detailed combat, traffic AI, save games and server-side economy need additional development.
