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
  "WOD you rather?",
  "As seen on a gym whiteboard",
  "Built during a rest interval",
  "100k or it didn't happen",
  "Pace yourself. Or don't.",
  "Your erg misses you",
  "Ho ho hold that pace",
  "Row, row, row your erg",
  "Three more minutes!",
  "The flywheel hungers",
  "Every meter counts. Some count half.",

  // Sarge
  "Sarge is watching your split",
  "Sarge barked. You rowed faster.",

  // erg
  "Watts up?",
  "EMOM: Every Meter On the Monitor",
  "Partner WOD with the whole gym",

  // EMOM
  "EMOM: Every Minute, One More",
  "EMOM: Every Mile? Oh, Meters.",

  // AMRAP
  "AMRAP: As Many Rows As Possible",
  "AMRAP: As Many Reindeer As Possible",
  "AMRAP: As Much Rest As Possible",
  "AMRAP: Another Meter, Really? Another Pull?",

  // FQ
  "FQ: Form Questionable",
  "FQ: Feeling Quite festive",
];

export function randomFlavor() {
  return FLAVOR_TEXT[Math.floor(Math.random() * FLAVOR_TEXT.length)];
}
