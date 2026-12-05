import { describe, expect, it } from "vitest";
import { allVocabulary, glossAlternatives, glossFor, vocabAnswers } from "./vocab-index";
import { isLenientlyCorrect } from "./grading";

describe("vocab quiz answers (R12)", () => {
  it("splits glosses into meanings", () => {
    expect(glossAlternatives("foot; leg")).toEqual(["foot", "leg"]);
    expect(glossAlternatives("shoe(s)")).toEqual(expect.arrayContaining(["shoe", "shoes"]));
  });

  const word = (kana: string) => allVocabulary().find((w) => w.kana === kana)!;

  it("doesn't accept the romaji reading as the meaning", () => {
    const w = word("すずしい");
    expect(vocabAnswers(w, "jp-to-en").some((a) => isLenientlyCorrect("suzushii", a))).toBe(false);
    expect(vocabAnswers(w, "jp-to-en").some((a) => isLenientlyCorrect(w.english, a))).toBe(true);
  });

  it("accepts every word that shares the English prompt", () => {
    const opens = allVocabulary().filter((w) => w.english === "to open");
    expect(opens.length).toBeGreaterThan(1);
    const accepted = vocabAnswers(opens[0], "en-to-jp");
    for (const w of opens) expect(accepted.some((a) => isLenientlyCorrect(w.kana, a))).toBe(true);
  });

  it("uses the Dutch gloss, falling back to English when none is filled in (glossFor)", () => {
    const w = word("すずしい");
    expect(glossFor(w, "en")).toBe(w.english);
    expect(glossFor(w, "nl")).toBe(w.englishTranslations?.nl);
    expect(glossFor({ ...w, englishTranslations: undefined }, "nl")).toBe(w.english);
  });

  it("splits a Dutch gloss into its alternatives, falling back to English when untranslated", () => {
    const w = word("すずしい");
    expect(
      vocabAnswers({ ...w, englishTranslations: { nl: "schoen(en); voet" } }, "jp-to-en", "nl"),
    ).toEqual(["schoenen", "schoen", "voet"]);
    expect(vocabAnswers({ ...w, englishTranslations: undefined }, "jp-to-en", "nl")).toEqual(
      glossAlternatives(w.english),
    );
  });

  it("accepts a counter's number with what it counts", () => {
    const ok = (kana: string, typed: string) =>
      vocabAnswers(word(kana), "jp-to-en").some((a) => isLenientlyCorrect(typed, a));
    expect(ok("ななこ", "seven round objects")).toBe(true);
    expect(ok("ななこ", "7 objects")).toBe(true);
    expect(ok("ななこ", "7")).toBe(true);
    expect(ok("ななこ", "seven people")).toBe(false);
    expect(ok("いっぴき", "1 small animal")).toBe(true);
  });
});
