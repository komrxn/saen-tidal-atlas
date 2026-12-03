# SAEN · A Place on the High Stair

[Watch and explore](https://komrxn.github.io/saen-tidal-atlas/)

A scroll-driven film about a fictional civilization, from the first fishing camp inside a flooded volcano to a connected society budgeting for its next storm. The film follows twelve chapters and a present-day prologue.

The optional atlas has a development graph with twenty milestones and their prerequisites, three council dilemmas, four viewpoints on the Outer Roads War, a tide lab and a chapter index. Council outcomes show illustrative trade-offs. The main film follows the written history.

## Build

Run `npm ci` and `npm run build` with Node.js 20 or later. Deploy `dist/` or use `.offline/index.html` as a self-contained copy. Use `npm run preview` to serve the web build on port 4173.

Scroll position controls the film camera, shot transitions and water level. The Remotion map follows the same scroll position. Reduced-motion mode presents the chapters as a static illustrated story. The tide lab provides a simplified cutaway when WebGL 2 is unavailable.

## Credits

Original fictional world, story, images and interfaces developed for an educational project. Built with Three.js, Anime.js, Manrope and Remotion Player. Six shaders are adapted from [ThreeUI Community](https://threeui.com/browse) under its [MIT license](src/threeui/LICENSE). The build includes third-party notices and the [Remotion license](src/REMOTION-LICENSE.md).

## Spatial direction

The Tidal Archive uses a single Three.js viewpoint along a curving route through original basalt chambers. Mounted images and lanterns occupy separate positions in the world. Tide material, the camera and the cutaway take their frame from scroll position. The illustrated layout remains available in reduced-motion mode and when WebGL 2 cannot initialize.

References: [Kage’s depth and camera flow](https://threeui.com/landing-pages/kage-landing-page) and [Folvra’s paper-led presentation](https://threeui.com/landing-pages/folvra).
