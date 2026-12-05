import { describe, expect, it } from "vitest";
import { allHiragana, allKanji, entryAnswer } from "./kana-index";

describe("entryAnswer language fallback", () => {
  it("returns romaji for kana regardless of language (romaji is never translated)", () => {
    const a = allHiragana().find((e) => e.char === "あ")!;
    expect(entryAnswer(a, "en")).toBe(a.romaji);
    expect(entryAnswer(a, "nl")).toBe(a.romaji);
  });

  it("uses the Dutch kanji meaning, falling back to English when none is filled in", () => {
    const k = allKanji()[0];
    expect(entryAnswer(k, "nl")).toBe(k.meaningTranslations?.nl);
    expect(entryAnswer({ ...k, meaningTranslations: undefined }, "nl")).toBe(k.meaning);
  });
});
