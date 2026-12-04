import { describe, expect, it } from "vitest";
import { dutchNorm } from "./grading-nl";
import { isLenientlyCorrect } from "./grading";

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
