# Performance changes (no visual / feature changes)

- HeroCanvas split out + lazy-loaded; canvas `frameloop="never"` while hero is off-screen
- Reel: viewport-sized item count (was 16 fixed), cached width (no per-frame layout read)
- Contact marquee paused while off-screen
- Works: mousemove coalesced to once per frame; previews pre-decoded before section; shared image files (animation keyed by project id)
- About panel: removed `backdrop-blur-xl` (background is fully opaque, so it was invisible)
- Experience photo: width/height, loading="lazy", decoding="async"
- Fonts: removed unused General Sans, Satoshi moved from CSS @import to <link>, preconnect to cdn.fontshare.com
- CSS: body `overflow-x: clip` (html keeps `hidden`) so body is no longer a scroll container
- Removed duplicate `@studio-freight/lenis` dependency (run `npm install` to refresh node_modules)
- Lossless PNG recompression (project images + textures inside Planet.glb): pixel-identical, geometry bytes untouched
- Deleted unused Vite-template files (App.css, hero.png, react.svg, vite.svg)
- Unreferenced now (safe to delete): public/images/driveagro.png, luckystake.png, transcare.png
