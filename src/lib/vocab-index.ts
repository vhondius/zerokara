import { books, orderedUnits } from "@/content/registry";
import type { VocabWord } from "@/content/schema";
import { pick } from "@/content/localize";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/languages";

export type VocabEntry = VocabWord & {
  theme: string;
  bookId: string;
  bookTitle: string;
  unitId: string;
  unitLabel: string;
  unitTitle: string;
  themeTranslations?: Record<string, string>;
  bookTitleTranslations?: Record<string, string>;
  unitTitleTranslations?: Record<string, string>;
};

/** Every vocabulary word taught across every book, in course order. */
export function allVocabulary(): VocabEntry[] {
  const seen = new Set<string>();
  const out: VocabEntry[] = [];
  for (const book of books) {
    for (const unit of orderedUnits(book)) {
      for (const s of unit.sections) {
        if (s.type !== "vocabulary_groups") continue;
        for (const g of s.data.groups) {
          for (const w of g.words) {
            // Dedup identity, always keyed on English — never localize this:
            // it's the cross-word identity key, not display text.
            const key = `${w.kana}|${w.english}`;
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({
              ...w,
              theme: g.theme,
              themeTranslations: g.themeTranslations,
              bookTitleTranslations: book.titleTranslations,
              unitTitleTranslations: unit.titleTranslations,
              bookId: book.id,
              bookTitle: book.title,
              unitId: unit.id,
              unitLabel: unit.label,
              unitTitle: unit.title,
            });
          }
        }
      }
    }
  }
  return out;
}

/**
 * Stable id for a word (vocabulary entries have no id field of their own).
 * Always keyed on English — this is the SRS/identity key, never localize it,
 * or rating/scheduling for the same word would fork across languages.
 */
export const vocabId = (w: { kana: string; english: string }) => `${w.kana}|${w.english}`;

/** The word's gloss in the given language, falling back to English if not yet translated. */
export function glossFor(
  w: { english: string; englishTranslations?: VocabWord["englishTranslations"] },
  lang: LanguageCode,
): string {
  return pick(w.english, w.englishTranslations, lang);
}

/**
 * The separate meanings inside a gloss: "foot; leg" → ["foot", "leg"],
 * "shoe(s)" → ["shoe", "shoes"], "to close; to shut" → both.
 */
export function glossAlternatives(english: string): string[] {
  const out = new Set<string>();
  for (const part of english.split(/[;,/]/)) {
    const p = part.trim();
    if (!p) continue;
    const plural = p.replace(/\((\w{1,3})\)/g, "$1").trim(); // shoe(s) → shoes
    const bare = p
      .replace(/\([^)]*\)/g, "")
      .replace(/\s+/g, " ")
      .trim(); // shoe(s) → shoe
    if (plural) out.add(plural);
    if (bare) out.add(bare);
  }
  return [...out];
}

/**
 * A counter word glossed as a bare number ("7") also accepts the number with
 * what it counts, taken from its theme: "counter: nanko (round/general
 * objects, 1-10)" → "7 round objects", "7 general objects", "7 objects".
 */
function counted(word: VocabEntry): string[] {
  const inner = word.theme.match(/^counter\b.*\(([^)]*)\)/i)?.[1];
  if (!inner || !/^\d+$/.test(word.english.trim())) return [];
  const nouns = new Set<string>();
  for (const group of inner.split(/,|\band\b/).map((g) => g.trim())) {
    if (!group || /^\d/.test(group)) continue; // "1-10"
    const parts = group.split("/").map((p) => p.trim());
    const head = parts[parts.length - 1].split(" ").pop() ?? "";
    for (const p of parts) {
      for (const n of [p.includes(" ") ? p : `${p} ${head}`.trim(), head]) {
        nouns.add(n);
        nouns.add(n.replace(/([^s])s$/, "$1")); // "1 round object"
      }
    }
  }
  return [...nouns].map((n) => `${word.english.trim()} ${n}`);
}

let byGloss: Map<string, VocabEntry[]> | null = null;
// English-anchored identity key — never localize: it's how synonym words
// (開く and 開ける, both "to open") are found, independent of UI language.
const glossKey = (english: string) => english.trim().toLowerCase();

/**
 * Accepted answers for a vocab quiz question. Japanese → <language> accepts
 * only the meaning (a romaji reading isn't a translation). English → Japanese
 * accepts every word sharing the same English prompt (開く and 開ける are both
 * "to open"), in kana, kanji or romaji — this direction's output is always
 * Japanese script, so it's unaffected by the active language.
 *
 * English-specific answer-variant splitting (`glossAlternatives`/`counted`)
 * only applies when grading against English; a non-English language gets its
 * own equivalent once that language has real content to test it against
 * (see DUTCH-PLAN.md Phase 7) — until then it accepts the plain gloss.
 */
export function vocabAnswers(
  word: VocabEntry,
  direction: "jp-to-en" | "en-to-jp",
  lang: LanguageCode = DEFAULT_LANGUAGE,
): string[] {
  if (direction === "jp-to-en") {
    if (lang !== "en") return glossAlternatives(glossFor(word, lang));
    return [...glossAlternatives(word.english), ...counted(word)];
  }
  if (!byGloss) {
    byGloss = new Map();
    for (const w of allVocabulary()) {
      const k = glossKey(w.english);
      byGloss.set(k, [...(byGloss.get(k) ?? []), w]);
    }
  }
  const same = byGloss.get(glossKey(word.english)) ?? [word];
  return [...new Set(same.flatMap((w) => [w.kana, w.kanji ?? "", w.romaji]).filter(Boolean))];
}
