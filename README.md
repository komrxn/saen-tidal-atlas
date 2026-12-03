# SAEN · A Place on the High Stair

[Watch and explore](https://komrxn.github.io/saen-tidal-atlas/)

A scroll-driven film about a fictional civilization, from the first fishing camp inside a flooded volcano to a connected society budgeting for its next storm. The film follows twelve chapters and a present-day prologue.

Each chapter gives a short account of a turning point. A compact strip shows a milestone and how culture, wealth, military readiness and knowledge change from the previous era. The scores are illustrative indices on a scale of 0–100. The atlas holds the full development tree, three council dilemmas, four viewpoints on the Outer Roads War, a tide lab and a chapter index.

## Build

Run `npm ci` and `npm run build` with Node.js 20 or later. Deploy `dist/` or use `.offline/index.html` as a self-contained copy. Use `npm run preview` to serve the web build on port 4173.

Scroll position controls the film camera, palette transitions and water level. The Remotion map zooms from the coast of Talren into the flooded crater of Un. Reduced-motion mode presents the chapters as a static illustrated story. The tide lab provides a simplified cutaway when WebGL 2 is unavailable. The Sound button enables an original score with thirteen arrangements and short cues. Web Audio synthesizes the music in the browser, including in the offline edition.

## Credits

Original fictional world, story, images and interfaces developed for an educational project. Built with Three.js, Anime.js, Manrope and Remotion Player. Six shaders are adapted from [ThreeUI Community](https://threeui.com/browse) under its [MIT license](src/threeui/LICENSE). The build includes third-party notices and the [Remotion license](src/REMOTION-LICENSE.md).

## Spatial direction

The Tidal Archive uses a single Three.js camera. The route bends around the caldera, climbs towards the freight works and drops back to the water. Near branches, field plaques, drifting leaves, basalt arches and distant image planes pass the camera at different speeds. Captions remain on a readable foreground plane while the scene moves. The illustrated layout remains available in reduced-motion mode and when WebGL 2 cannot initialize.

References: [Kage’s depth and camera flow](https://threeui.com/landing-pages/kage-landing-page) and [Folvra’s paper-led presentation](https://threeui.com/landing-pages/folvra).
