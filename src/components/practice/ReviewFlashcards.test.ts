import { describe, expect, it } from "vitest";
import { allVocabulary } from "@/lib/vocab-index";
import { vocabReviewCards } from "./ReviewFlashcards";

describe("vocabReviewCards direction", () => {
  const words = allVocabulary().slice(0, 30);

  it("is always Japanese→English when mixedDirection is off", () => {
    const cards = vocabReviewCards(words, false);
    for (const [card, w] of cards.map((c, i) => [c, words[i]] as const)) {
      expect(card.frontLabel).toBe(w.kanji || w.kana);
      expect(card.backLabel).toBe(w.english);
    }
  });

  it("mixes in English→Japanese prompts when mixedDirection is on", () => {
    const cards = vocabReviewCards(words, true);
    const flipped = cards.filter((c, i) => c.frontLabel === words[i].english);
    expect(flipped.length).toBeGreaterThan(0);
    expect(flipped.length).toBeLessThan(cards.length);
    for (const [card, w] of flipped.map((c) => [c, words[cards.indexOf(c)]] as const)) {
      expect(card.backLabel).toBe(w.kanji || w.kana);
    }
  });

  it("keeps id, itemType, and lessonHref the same regardless of direction", () => {
    const jpToEn = vocabReviewCards(words, false);
    const mixed = vocabReviewCards(words, true);
    for (let i = 0; i < words.length; i++) {
      expect(mixed[i].id).toBe(jpToEn[i].id);
      expect(mixed[i].itemType).toBe(jpToEn[i].itemType);
      expect(mixed[i].lessonHref).toEqual(jpToEn[i].lessonHref);
    }
  });
});
