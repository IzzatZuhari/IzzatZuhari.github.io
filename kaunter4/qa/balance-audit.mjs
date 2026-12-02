import fs from "node:fs";
import vm from "node:vm";

const context = { console, Date, Math: Object.create(Math) };
context.globalThis = context;
vm.createContext(context);

const cardsSource = fs.readFileSync(
  new URL("../cards.js", import.meta.url),
  "utf8",
);
const balanceSource = fs.readFileSync(
  new URL("../balance.js", import.meta.url),
  "utf8",
);
vm.runInContext(
  `${cardsSource};globalThis.__groups={CARDS,KK,LEG,SP};`,
  context,
  { timeout: 5000 },
);
vm.runInContext(balanceSource, context, { timeout: 5000 });

const { CARDS, KK, LEG, SP } = context.__groups;
const all = [...CARDS, ...KK, ...LEG, ...Object.values(SP)];
const stats = (choice) => choice.slice(0, 3).map((value) => Number(value) || 0);
const dominates = (a, b) =>
  a.every((value, i) => value >= b[i]) && a.some((value, i) => value > b[i]);
const comparable = (card) =>
  JSON.stringify(card[4].slice(3)) === JSON.stringify(card[6].slice(3));

const dominated = all.filter((card) => {
  if (!comparable(card)) return false;
  const a = stats(card[4]);
  const b = stats(card[6]);
  return dominates(a, b) || dominates(b, a);
});
const duplicateTitles = all.length - new Set(all.map((card) => card[1])).size;

if (dominated.length)
  throw new Error(
    `${dominated.length} comparable cards still have a dominated choice`,
  );
if (duplicateTitles)
  throw new Error(`${duplicateTitles} duplicate card titles found`);

console.log(
  JSON.stringify(
    {
      standardCards: CARDS.length,
      ethicalCases: KK.length,
      legends: LEG.length,
      scheduledEvents: Object.keys(SP).length,
      corrected: context.K4_BALANCE_AUDIT.corrected,
      deterministicSwaps: context.K4_BALANCE_AUDIT.swapped,
    },
    null,
    2,
  ),
);
