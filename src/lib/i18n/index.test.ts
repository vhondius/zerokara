import { describe, expect, it } from "vitest";
import { plural, t, type AreaDict } from "./index";

const area: AreaDict = {
  en: {
    greeting: "Hello {name}",
    count: (v) => `${v.n} ${plural(Number(v.n), "item", "items")}`,
    onlyInEnglish: "English-only string",
  },
  nl: {
    greeting: "Hallo {name}",
    count: (v) => `${v.n} ${plural(Number(v.n), "item", "items")}`,
  },
};

describe("t", () => {
  it("interpolates variables", () => {
    expect(t(area, "en", "greeting", { name: "Vincent" })).toBe("Hello Vincent");
    expect(t(area, "nl", "greeting", { name: "Vincent" })).toBe("Hallo Vincent");
  });

  it("falls back to English when a key is missing for the active language", () => {
    expect(t(area, "nl", "onlyInEnglish")).toBe("English-only string");
  });

  it("supports function entries for pluralization", () => {
    expect(t(area, "en", "count", { n: 1 })).toBe("1 item");
    expect(t(area, "en", "count", { n: 2 })).toBe("2 items");
  });
});

describe("plural", () => {
  it("picks singular only at exactly 1", () => {
    expect(plural(0, "card", "cards")).toBe("cards");
    expect(plural(1, "card", "cards")).toBe("card");
    expect(plural(2, "card", "cards")).toBe("cards");
  });
});
