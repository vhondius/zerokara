import { describe, expect, it } from "vitest";
import { dutchNorm } from "./grading-nl";
import { isLenientlyCorrect } from "./grading";
import { jfz1 } from "@/content/books/jfz-1";
import { jfz2 } from "@/content/books/jfz-2";
import { jfz3 } from "@/content/books/jfz-3";
import { jfz4 } from "@/content/books/jfz-4";
import { jfz5 } from "@/content/books/jfz-5";
import type { Book } from "@/content/schema";
import { localizeBook } from "@/content/localize";

describe("Dutch time phrases (half-hour convention)", () => {
  it.each([
    ["half drie", "2:30"], // half *toward* three — the reverse of English "half past three"
    ["half negen", "8:30"],
    ["kwart voor drie", "2:45"],
    ["kwart na drie", "3:15"],
    ["drie uur", "3:00"],
    ["15:00", "3:00"],
    ["15.00", "3:00"],
  ])("%s = %s", (phrase, canonical) => expect(dutchNorm(phrase)).toBe(dutchNorm(canonical)));

  it("does not confuse half drie with half past three (3:30)", () => {
    expect(dutchNorm("half drie")).not.toBe(dutchNorm("3:30"));
  });
});

describe("Dutch compound number words", () => {
  it.each([
    ["eenentwintig", "21"],
    ["tweeëntwintig", "22"],
    ["drieëntwintig", "23"],
    ["vierentwintig", "24"],
    ["vijfentwintig", "25"],
    ["negentig", "90"],
  ])("%s = %s", (word, digits) => expect(dutchNorm(word)).toBe(dutchNorm(digits)));
});

describe("Dutch elisions", () => {
  it("expands 't and 'n before comparison", () => {
    expect(dutchNorm("'t huis")).toBe(dutchNorm("het huis"));
    expect(dutchNorm("'n kat")).toBe(dutchNorm("een kat"));
  });
});

describe("gradeAnswer wired to the Dutch normalizer via lang", () => {
  it("grades a Dutch time answer correctly end-to-end", () => {
    expect(isLenientlyCorrect("het is half drie", "Het is 2:30.", "nl")).toBe(true);
    expect(isLenientlyCorrect("het is half drie", "Het is 3:30.", "nl")).toBe(false);
  });
});

describe("Dutch references containing romaji-like words", () => {
  it('still gets Dutch normalization when the reference has "de"', () => {
    expect(isLenientlyCorrect("de les begint om 2:30", "De les begint om half drie.", "nl")).toBe(
      true,
    );
    expect(isLenientlyCorrect("de les begint om 3:30", "De les begint om half drie.", "nl")).toBe(
      false,
    );
  });
});

function translatedExercises(book: Book) {
  const nl = localizeBook(book, "nl");
  const exercises = nl.units.flatMap((u) =>
    u.sections.flatMap((s) => (s.type === "lesson_activities" ? s.data.exercises : [])),
  );
  return book.units
    .flatMap((u) =>
      u.sections.flatMap((s) => (s.type === "lesson_activities" ? s.data.exercises : [])),
    )
    .filter((e) => e.answerTranslations?.nl && e.kind === "translate")
    .map((e) => exercises.find((x) => x.id === e.id)!);
}

describe.each([jfz1, jfz2, jfz3, jfz4, jfz5])("$id Dutch content grades against itself", (book) => {
  const translated = translatedExercises(book);

  it("has translated answers", () => {
    expect(translated.length).toBeGreaterThan(50);
  });

  it("accepts every Dutch reference answer (each alternative) typed back verbatim", () => {
    const failing = translated.filter((e) => {
      const refs = Array.isArray(e.answer) ? e.answer : [e.answer ?? ""];
      // " / " separates alternative answers, so each piece is typed on its own.
      return !refs
        .flatMap((r) =>
          (r ?? "")
            .replace(/\s*\([^)]*\)/g, "")
            .replace(/([\p{L}]+)(?:\/[\p{L}]+)+/gu, "$1") // "vroeg/snel": type one word
            .split(" / "),
        )
        .every((r) => isLenientlyCorrect(r, e.answer, "nl"));
    });
    expect(failing.map((e) => e.id)).toEqual([]);
  });
});

describe("Book 1 Dutch time answers", () => {
  const translated = translatedExercises(jfz1);

  it("grades the 10:30-15:00 time answer from Dutch clock phrases", () => {
    const e = translated.find((x) => /half elf/.test(JSON.stringify(x.answer)))!;
    expect(
      isLenientlyCorrect("Het is van half elf 's ochtends tot drie uur 's middags", e.answer, "nl"),
    ).toBe(true);
    expect(isLenientlyCorrect("Het is van 10:30 tot 3 uur", e.answer, "nl")).toBe(true);
    expect(isLenientlyCorrect("Het is van half tien tot 3 uur", e.answer, "nl")).toBe(false);
  });
});
