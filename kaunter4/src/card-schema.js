/** Readable source schema for new content. Legacy positional cards are adapted at build/runtime. */
export const cardSchema = Object.freeze({
  required: ["id", "category", "icon", "title", "prompt", "choices"],
  categories: [
    "document",
    "integrity",
    "service",
    "operations",
    "special",
    "legend",
  ],
});

export function validateCard(card) {
  const errors = [];
  for (const key of cardSchema.required)
    if (!(key in card)) errors.push(`missing ${key}`);
  if (card.id && !/^[a-z0-9-]+$/.test(card.id))
    errors.push("id must be kebab-case");
  if (card.category && !cardSchema.categories.includes(card.category))
    errors.push("unknown category");
  if (card.choices && card.choices.length !== 2)
    errors.push("exactly two choices required");
  for (const [index, choice] of (card.choices || []).entries()) {
    if (!choice.label) errors.push(`choice ${index + 1} needs a label`);
    for (const stat of ["energy", "patience", "kpi"]) {
      if (!Number.isFinite(choice[stat]))
        errors.push(`choice ${index + 1} needs numeric ${stat}`);
    }
  }
  return errors;
}

export function toLegacyCard(card) {
  const outcome = (choice) => [
    choice.energy,
    choice.patience,
    choice.kpi,
    choice.ending ?? null,
    choice.followup ?? null,
    choice.chance ?? null,
  ];
  return [
    card.icon,
    card.title.ms,
    card.prompt.ms,
    card.choices[0].label.ms,
    outcome(card.choices[0]),
    card.choices[1].label.ms,
    outcome(card.choices[1]),
  ];
}
