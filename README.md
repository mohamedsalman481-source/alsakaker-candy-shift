# ALSAKAKER — Candy Shift

**Switch your sister. Flip the road.** A bright, toy-like HTML5 hoverboard runner starring Layla and Layali. Made for touch screens and keyboards. The whole game is in English.

## Play

Run this directory through any static web server. For example, with Python installed:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. ES modules need HTTP or HTTPS; double-clicking `index.html` as a local file is not supported. Audio starts after the first player interaction, as required by mobile browsers.

## The sweet side

- Six progressively faster Journey stages across Sugar Skyline, Jelly Jungle and Soda Lagoon.
- Endless Arcade with changing worlds and fresh routes.
- A date-seeded Daily Mix: the same route on the same UTC date. Scores are local personal bests, with no server or online ranking.
- Layla passes mint gates; Layali passes berry gates. Each gate also shows a name.
- Jump chocolate crates and gaps. Jump through a rainbow ring for a five-second bonus route.
- Switch just before a correct gate for a Perfect Shift; build a chain and a score multiplier of up to ×5.
- Fill the meter for Sugar Rush: a brief burst of speed, safe obstacles and extra candy.
- Shields, three hearts, impact pause, optional particles and screen shake.
- Eight cosmetic boards bought with earned gold. All boards have identical abilities. No purchases, ads or paid advantages.
- Daily quests, local progress, one-tap retry, native score sharing when available, and a ghost of a previous personal best on matching routes.
- Three original procedural music arrangements and synthesized effects. No streamed tracks or audio downloads.

## Controls

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move lane | Swipe left/right, or arrow buttons | A / D, left / right |
| Jump | Swipe up, or Jump button | Space, W, up |
| Switch sister | Tap the road, or Shift button | X, C, Shift, down |
| Pause | Pause button | P, Escape |

The game pauses when the window loses focus. Portrait and landscape layouts are supported. The help panel includes an extra-motion toggle, and the top bar includes sound and full-screen controls where available.

## GitHub Pages / game portal upload

For a static game portal, upload the HTML5 ZIP; `index.html` is already at the ZIP root. No build or backend is required. Keep `assets/` and the JavaScript modules together. Use an iframe that permits audio and full-screen if those features are wanted.

For GitHub Pages: extract this ZIP, upload its contents to your repository root, then open Settings → Pages → Deploy from a branch → main → / (root) → Save. Keep index.html directly in the root, not inside a nested folder. GitHub publishes the URL in Pages after the deployment completes.

The game contains no portal SDK, ad integration, analytics or account service. A specific portal may require its own SDK and review before release there.

## Development

No runtime dependencies, package install or bundler are needed. Node.js 20+ is sufficient for checks:

```sh
npm test
npm run check
```

`data.js` defines the economy, save validation, worlds and seeded challenge patterns. `game.js` contains the deterministic 120 Hz simulation, independent of the DOM. `render.js` draws the perspective road and layered sprite animation. `main.js` connects controls, menus, save data and game events. `audio.js` handles original Web Audio music and effects.

Character motion uses eight bounded poses per sister, combined with board tilt, lane interpolation, a jump arc and event effects. See `scripts/character-art.md` and `scripts/world-art.md` for asset details and generation records.

## Verification

The automated suite covers deterministic daily routes, reachable patterns, jump and phase collisions, switch cooldown, shields, Rush/bonus safety, pause, loss, six clean Journey completions, three Daily Mix routes, twelve 150-second Arcade simulations, reward idempotency, purchases, UTC quest resets and save bounds.

Browser review covered desktop, 390×844 and 360×740 portrait layouts, 844×390 landscape, tutorial entry, live movement/switching/jumping, pause, stage locks, shop purchase/equip, quest claims, Daily Mix entry, completion and loss result screens, returning from the shop to results, and retry. Completion/loss UI checks used an isolated input-driver fixture that is removed from release. Test progress was cleared afterward. Physical iOS/Android devices and all portal environments have not been tested; device-specific audio and performance should be checked before a commercial launch.

## Data and rights

Progress is stored only in this browser under `alsakaker-candy-shift-v1`. Clearing site data resets it. There are no network calls for gameplay, no telemetry and no online leaderboard. Native sharing occurs only after the player presses Share.

The visual assets were created for this ALSAKAKER project, including the supplied studio identity and the family-inspired heroes. They are not a general-purpose licensed character pack. Studio branding and family likenesses remain controlled by the project owner. See `AUDIO-CREDITS.md` for the original audio's CC0 dedication. No third-party game art, music or characters are included.
