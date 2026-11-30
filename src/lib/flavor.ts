export const FLAVOR_TEXT = [
  "Sponsored by chalk",
  "Now with 50% fewer burpees",
  "3, 2, 1… go!",
  "Is it a calorie or a meter? Yes.",
  "Legs, body, arms. Arms, body, legs.",
  "Powered by leftover pie",
  "Jingle bells, the erg smells",
  "Who needs a sleigh when you have a SkiErg?",
  "BikeErg meters: now half off!",
  "Hydrate or diedrate",
  "Rest is part of the program. Allegedly.",
  "WOD you rather?",
  "As seen on a gym whiteboard",
  "Built during a rest interval",
  "100k or it didn't happen",
  "Pace yourself. Or don't.",
  "Your erg misses you",
  "Ho ho hold that pace",
  "Row, row, row your erg",
  "Three more minutes!",
  "Technically a cardio PR",
  "The flywheel hungers",
  "Every meter counts. Some count half.",
];

export function randomFlavor() {
  return FLAVOR_TEXT[Math.floor(Math.random() * FLAVOR_TEXT.length)];
}
