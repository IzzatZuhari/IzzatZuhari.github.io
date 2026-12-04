# Kaunter 4

Kaunter 4 is a static, installable browser game. `cards.js` and `game.js` are production bundles retained for compatibility. New work should remain readable and independently testable.

## Runtime layers

- `cards.js` — legacy content bundle.
- `balance.js` — deterministic choice order and balance correction.
- `game.js` — legacy game engine bundle.
- `enhancements.js` — readable gameplay, accessibility, audio and progression hooks.
- `enhancements.css` — responsive and accessible presentation layer.
- `visual-overhaul.js` — idempotent homepage composition, atmosphere and sprite presentation hooks.
- `visual-overhaul.css` — original cozy pixel-art interface, responsive layouts and motion.
- `art/office-scene.webp` — optimized original raster backdrop used by the game and launch screen.
- `src/card-schema.js` — object schema for new bilingual card content.

## Visual direction

Version 2 uses an original 16-bit Malaysian district-office aesthetic: tropical scenery, timber, woven motifs, parchment documents and restrained pixel motion. It is inspired by the warmth and readability of farming-life games without copying another game's artwork, characters or interface.

The legacy engine still owns all interactive nodes. The visual composer moves those existing nodes into a less cluttered menu rather than cloning them, which preserves their event listeners.

## Content model

New cards should use named fields (`energy`, `patience`, `kpi`, `ending`, `followup`) rather than positional indexes. Include both `ms` and `en` strings. `toLegacyCard()` provides compatibility while the remaining legacy content is migrated.

## Quality checks

Run from this directory:

```sh
node qa/balance-audit.mjs
```

The audit rejects duplicate titles and choices that are strictly dominated when both options have the same hidden consequences.

Before release, also syntax-check the readable JavaScript, clear any installed service worker, and exercise the menu, shift start, both decision buttons, keyboard controls, document zoom and offline reload at mobile and desktop sizes.

## Leaderboard trust

The current deployment is static. Scores displayed by the community leaderboard are intentionally labelled unverified. A verified competitive board requires a server-authoritative run token, version/seed validation, rate limiting and database row-level policies; client-side hashing alone is not security.
