# SKYFALL DEFENSE

Open `index.html` in a browser (phone in portrait works best). No build step.
Three.js loads from a CDN, so you need internet. For offline play, download
three.min.js (r128) into `lib/` and change the script tag in index.html.
Run a local server if you like: `python3 -m http.server` then open http://localhost:8000

## Files (loaded in this order, they share one global scope)

| File | What lives here |
|---|---|
| css/style.css | All styling: HUD, home screen, panels, menus |
| index.html | Screens (home, HUD, modal, pause, result) and script tags |
| js/01-data-save.js | Icons, ST (buildings), VAR (rare variants), EN (enemies), research, challenges, localStorage save |
| js/02-renderer-models.js | Renderer, lights, geometry merge helpers, building 3D models |
| js/03-enemy-models-world.js | Enemy 3D models, sky, stars, moon, land sections |
| js/04-engine-state.js | Particles, projectiles, beams, game state G, structures, land expansion |
| js/05-enemies-projectiles.js | Damage, enemy AI and movement, kills and drops, projectile update |
| js/06-turrets-director.js | Turret targeting and firing, power and radar tick, wave director, events, adaptation |
| js/07-camera-run-radar-sound.js | Sound, Sky/Base camera, start/end run, radar display, main loop |
| js/08-ui-input.js | HUD, build/select panels, placement ghost, abilities, touch input |
| js/09-menus-boot.js | Home menus (research, blueprints, challenges, records, settings), results, startup |

## Easy places to improve

- New building: add to `ST` (01), a model in `buildStruct` (02), firing in `fire` (06).
- New rare variant: add to `VAR` (01); abilities are checked via `v.ab` in `fire` (06).
- New enemy: add to `EN` (01), model in `buildEnemy` (03), behavior in `updEnemy` (05).
- Balance: costs and stats in 01, wave budget and timings in `spawnGroup` / `director` (06).
- New event: add to the list in `startEvent` (06).
- Save data lives in localStorage under `skyfall_defense_v1`.

## Publishing with Google Search Console

1. Host this whole folder at the root of your domain (GitHub Pages, Netlify, Cloudflare Pages or any web host).
   The files `favicon.ico`, `site.webmanifest`, `robots.txt` and `sitemap.xml` must sit at the site root.
2. Replace `https://YOUR-DOMAIN.com` with your real address in: `index.html` (canonical, og:url, og:image, twitter:image, JSON-LD), `robots.txt`, `sitemap.xml`.
   Quick way: `grep -rl YOUR-DOMAIN.com . | xargs sed -i 's#https://YOUR-DOMAIN.com#https://yourgame.com#g'`
3. In Search Console choose "Add property", then verify:
   - Domain property: add the DNS TXT record Google gives you, or
   - URL prefix property: download Google's `googleXXXX.html` file into this folder (root), or uncomment the `google-site-verification` meta tag in `index.html` and paste the code.
4. Sitemaps menu: submit `sitemap.xml`.
5. URL Inspection: paste your home page address and click "Request indexing".
6. Check the favicon at yourdomain/favicon.ico. Google can take days to show it in results.
   Favicon rules: square, a multiple of 48px (we ship 48/192/512), same file type reachable by Googlebot.

Icon files in `icons/`: 16, 32, 48 favicons, apple-touch-icon (180), android-chrome 192/512, maskable 192/512 for installable app, og-image 1200x630 for link previews.

## Version 1.1 notes

- SKY MODE camera now stands on the ground between your defenses (nearest free cell to the core) and turns a full 360 degrees with drag and a little inertia. Pitch goes from just below the horizon to straight up. It auto-faces the nearest threat when you switch.
- Night is darker. Enemies are found by their lights: headlights, nav lights, engine glow (all drawn in one batch, see LAMPS and CONE in js/01-data-save.js, lampPass in js/06). Headlight beams and ground light pools are added per enemy (js/05).
- Animations: build pop, turret recoil, shot-down aircraft tumble then explode, shockwave rings, land rising from below, dome growth, camera shake, damage flash, HUD bumps and menu slide-ins.
- Performance: device-based first-launch quality, automatic quality drop, 30 FPS battery saver (also automatic on very slow devices), lower enemy caps on low quality.
- HOW TO PLAY screen (home menu, the ? button in game, and shown once on first deploy).
