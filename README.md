# SAEN · A Civilization Shaped by the Tide

[Watch the story](https://komrxn.github.io/saen-tidal-atlas/)

A scroll-driven history of a fictional civilization founded inside a flooded volcano on the coast of Talren. The story follows seven chapters, from the first fishing camp to the debate over the next storm.

Scrolling sets the camera, chapter dissolves, Remotion map frame and water height. Reversing the scroll reverses the scenes. The page stays still when scrolling stops. Reduced-motion mode lays out the same story as illustrated chapters.

## Build

Run `npm ci` and `npm run build` with Node.js 20 or newer. `dist/` is the web deployment and `.offline/index.html` is the portable edition. An animated caldera cutaway is enabled when WebGL 2 is available.

## Credits

Original fictional world, text, illustrations, historical charts and caldera model created for this university project. Uses Anime.js for scroll scrubbing, Three.js for the cutaway, and Remotion Player for the animated map of Talren.

The film uses six ThreeUI Community shaders by Meng To with a colour treatment and frame values driven directly by scroll. [Community catalog](https://threeui.com/browse) · [Source revision](https://github.com/MengTo/threeui/tree/68802d5428071ada5c20db8094b1649e6bb770ed/src/shaders) · [MIT license](src/threeui/LICENSE). [Remotion license](src/REMOTION-LICENSE.md).

The build includes third-party notices.
