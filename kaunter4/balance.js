/* Kaunter 4 balance layer: deterministic choice order and trade-off correction. */
(() => {
  "use strict";

  const daySeed = new Date().toISOString().slice(0, 10);
  const hash = (value) => {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  const numeric = (choice) =>
    choice.slice(0, 3).map((v) => (typeof v === "number" ? v : 0));
  const dominates = (a, b) =>
    a.every((value, i) => value >= b[i]) && a.some((value, i) => value > b[i]);
  const sameConsequences = (a, b) =>
    JSON.stringify(a.slice(3)) === JSON.stringify(b.slice(3));

  let corrected = 0;
  let swapped = 0;

  const tune = (card) => {
    if (
      !Array.isArray(card) ||
      !Array.isArray(card[4]) ||
      !Array.isArray(card[6])
    )
      return;
    const a = numeric(card[4]);
    const b = numeric(card[6]);

    if (sameConsequences(card[4], card[6])) {
      const aWins = dominates(a, b);
      const bWins = dominates(b, a);
      if (aWins || bWins) {
        const strong = aWins ? card[4] : card[6];
        const weak = aWins ? card[6] : card[4];
        const dimension = hash(card[1]) % 2; // energy or patience; avoid KPI inflation
        const tradeoff = dimension === 0 ? 1 : 0;
        weak[dimension] = strong[dimension] + 5;
        if (weak[tradeoff] >= strong[tradeoff])
          weak[tradeoff] = strong[tradeoff] - 5;
        corrected++;
      }
    }

    // Everyone receives the same left/right order on the same UTC date.
    if ((hash(`${daySeed}:${card[1]}`) & 1) === 1) {
      [card[3], card[5]] = [card[5], card[3]];
      [card[4], card[6]] = [card[6], card[4]];
      if (card.br === 0) card.br = 1;
      else if (card.br === 1) card.br = 0;
      swapped++;
    }
  };

  [CARDS, KK, LEG, Object.values(SP)].forEach((group) => group.forEach(tune));

  globalThis.K4_BALANCE_AUDIT = Object.freeze({
    corrected,
    swapped,
    seed: daySeed,
  });
})();
