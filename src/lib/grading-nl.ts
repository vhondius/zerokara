/* ------------------------------------------------------------------ */
/* Dutch normalisation                                                 */
/* ------------------------------------------------------------------ */

const DUTCH_UNITS = ["nul", "een", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen"];
const DUTCH_TEENS = [
  "tien",
  "elf",
  "twaalf",
  "dertien",
  "veertien",
  "vijftien",
  "zestien",
  "zeventien",
  "achttien",
  "negentien",
];
const DUTCH_TENS = [
  "",
  "",
  "twintig",
  "dertig",
  "veertig",
  "vijftig",
  "zestig",
  "zeventig",
  "tachtig",
  "negentig",
];
const DUTCH_NUMBER_WORDS: Record<string, string> = {};
DUTCH_UNITS.forEach((w, i) => (DUTCH_NUMBER_WORDS[w] = String(i)));
DUTCH_TEENS.forEach((w, i) => (DUTCH_NUMBER_WORDS[w] = String(10 + i)));
DUTCH_TENS.forEach((tensWord, i) => {
  if (!tensWord) return;
  DUTCH_NUMBER_WORDS[tensWord] = String(i * 10);
  // Compound numbers are one word: "<unit>en<tens>", except "twee"/"drie" end
  // in a vowel letter, which would collide with "en"'s leading e — Dutch
  // orthography inserts a diaeresis there ("tweeëntwintig", "drieëntwintig").
  DUTCH_UNITS.slice(1).forEach((unit, j) => {
    const joiner = unit === "twee" || unit === "drie" ? "ën" : "en";
    DUTCH_NUMBER_WORDS[`${unit}${joiner}${tensWord}`] = String(i * 10 + j + 1);
  });
});
const DUTCH_NUMBER_WORDS_RE = new RegExp(
  `\\b(${Object.keys(DUTCH_NUMBER_WORDS)
    .sort((a, b) => b.length - a.length)
    .join("|")})\\b`,
  "g",
);

/** Common informal Dutch elisions, expanded before comparison. */
const DUTCH_ELISIONS: [RegExp, string][] = [
  // No leading \b: the apostrophe isn't a word character, so a boundary
  // never matches directly before it — anchor on the trailing boundary only.
  [/'t\b/g, "het"],
  [/'n\b/g, "een"],
];

function expandDutchElisions(s: string): string {
  let out = s.replace(/[‘’`]/g, "'");
  for (const [re, rep] of DUTCH_ELISIONS) out = out.replace(re, rep);
  return out;
}

/**
 * Clock times in common Dutch forms become "<h12>:<mm>", matching
 * `normalizeTimes()`'s English output format so both sides of a comparison
 * land on the same canonical token.
 *
 * Critical: Dutch "half <N>" means half *toward* N — "half drie" is 2:30, the
 * reverse of English "half past three" (3:30). Written from the Dutch
 * convention directly, not derived from the English table by substitution.
 */
function normalizeTimesNl(s: string): string {
  const fmt = (h: number, m: number) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`;
  return s
    .replace(/\bhalf (\d{1,2})\b/g, (_, h) => fmt(+h - 1, 30))
    .replace(/\bkwart voor (\d{1,2})\b/g, (_, h) => fmt(+h - 1, 45))
    .replace(/\bkwart na (\d{1,2})\b/g, (_, h) => fmt(+h, 15))
    .replace(/\b(\d{1,2})\s*uur\b/g, (_, h) => fmt(+h, 0))
    .replace(/\b(\d{1,2})\s*[:.]\s*(\d{2})\b/g, (_, h, m) =>
      +h < 24 && +m < 60 ? fmt(+h, +m) : _,
    );
}

export function dutchNorm(s: string): string {
  return normalizeTimesNl(
    expandDutchElisions(s.normalize("NFKC").toLowerCase()).replace(
      DUTCH_NUMBER_WORDS_RE,
      (w) => DUTCH_NUMBER_WORDS[w],
    ),
  )
    .replace(/(\d):(\d)/g, "$1∶$2") // keep the time colon (as ∶) through punctuation stripping
    .replace(/[.,!?;:'"“”‘’()[\]{}\-–—_/\\]/g, " ")
    .replace(/∶/g, ":")
    .replace(/\s+/g, " ")
    .replace(/(\d) (?=\d)/g, "$1") // phone numbers
    .trim();
}
