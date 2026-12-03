# SAEN · Atlas of the Tide

An eleven-checkpoint 3D exhibition about a fictional civilization built inside a flooded volcano.

[Visit the exhibition](https://komrxn.github.io/saen-tidal-atlas/)

Scroll through the atlas or choose **Present** to walk through it checkpoint by checkpoint. In presentation mode, use the arrow keys or Space to advance and Escape to return to the exhibition. In the cutaway, drag or use the arrow keys when the model has focus. The tide slider works with both mouse and keyboard.

## Build

Run `npm ci` and `npm run build` with Node.js 20 or newer. The web build lives in `dist/`. To open the self-contained version directly in a browser, use `.offline/index.html`. The full 3D model uses WebGL 2. A schematic is available when WebGL cannot initialize.

## Credits

Original setting, text, illustrations and caldera model created for this exhibition. The site uses [Three.js](https://threejs.org/), [Anime.js](https://animejs.com/), Manrope and Lucide icons.

Six **ThreeUI Community** shader implementations by Meng To are adapted to Saen’s palette and mounted in a shared renderer. The originals are Emerald Horizon, Ribbon Field, Liquid Form, Bell Field, Stream Convergence and Dot Matrix. [Community catalog](https://threeui.com/browse) · [Source revision](https://github.com/MengTo/threeui/tree/68802d5428071ada5c20db8094b1649e6bb770ed/src/shaders) · [MIT license](src/threeui/LICENSE).

The static build includes the third-party notices. This is a fictional worldbuilding project.
