# Kaunter 4

Kaunter 4 is a static, installable browser game. `cards.js` and `game.js` are production bundles retained for compatibility. New work should remain readable and independently testable.

## Runtime layers

- `cards.js` — legacy content bundle.
- `balance.js` — deterministic choice order and balance correction.
- `game.js` — legacy game engine bundle.
- `enhancements.js` — readable gameplay, accessibility, audio and progression hooks.
- `enhancements.css` — responsive and accessible presentation layer.
- `src/card-schema.js` — object schema for new bilingual card content.

## Content model

New cards should use named fields (`energy`, `patience`, `kpi`, `ending`, `followup`) rather than positional indexes. Include both `ms` and `en` strings. `toLegacyCard()` provides compatibility while the remaining legacy content is migrated.

## Quality checks

Run from this directory:

```sh
node qa/balance-audit.mjs
```

The audit rejects duplicate titles and choices that are strictly dominated when both options have the same hidden consequences.

## Leaderboard trust

The current deployment is static. Scores displayed by the community leaderboard are intentionally labelled unverified. A verified competitive board requires a server-authoritative run token, version/seed validation, rate limiting and database row-level policies; client-side hashing alone is not security.
