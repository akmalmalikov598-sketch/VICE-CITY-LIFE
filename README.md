# VICE CITY LIFE — Enhanced Open-World Prototype

Original Three.js + Vite browser game. Inspired by open-world city games; it does not copy GTA's proprietary maps, characters, branding, models, or assets.

## Run locally
1. Install Node.js 18+
2. `npm install`
3. `npm run dev`

## Production
- Build: `npm run build`
- Render Static Site build command: `npm install && npm run build`
- Render publish directory: `dist`

## Controls
- WASD: walk / drive
- E: enter or exit a nearby car
- F: interact, talk, enter/exit buildings, complete work
- G: basic close-range conflict action
- Space: jump
- Shift: run
- R: reset current car
- Escape: close dialog
- Touch controls available on phones

## Implemented
- Procedural city grid, building facades, windows, palm trees, waterfront and street props
- Third-person character movement and follow camera
- Drivable vehicles and a dealership purchase flow
- Pedestrian NPCs with wandering and dialogue
- Basic close-range conflict event and wanted-level escalation
- Police pursuit and jail/release loop
- Job menu and reward loop
- Furnished interior room scene with furniture, lights, and an exit interaction
- Cash, inventory display, mission rewards and local browser save
- Responsive desktop/mobile HUD

## Important limitations
This is an enhanced playable prototype, not a finished AAA game. The city and people are procedurally generated low-poly/stylized assets, not photorealistic. Buildings currently share a reusable furnished interior rather than unique fully modelled interiors. NPC AI, combat, police, jobs and driving are simplified game systems. There is no online multiplayer, backend accounts, cloud saves, full traffic simulation, advanced vehicle physics, voice acting, or production-grade character animation. Those require dedicated art assets, additional engineering, multiplayer infrastructure, testing and ongoing hosting.


## Professional V2 update
- Added ambient moving civilian traffic on the city's main avenue lanes.
- Traffic vehicles continuously circulate through the playable city area.
- This remains an evolving browser-game prototype, not a finished AAA production.


## Cinematic Graphics V3
- Warm sunset sky dome, atmospheric distance fog and cinematic color grading.
- Higher rendering resolution and improved shadow-map quality.
- More detailed building silhouettes with roof crowns, facade bands, corner trim and rooftop structures.
- Varied warm illuminated windows and richer waterfront material.
- These are procedural visual improvements; the game is still not photorealistic or equivalent to a AAA title.
