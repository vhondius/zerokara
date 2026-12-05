import { describe, expect, it } from "vitest";
import { localize, localizeLabel, pick } from "./localize";

describe("pick", () => {
  it("returns the base value for English", () => {
    expect(pick("cat", { nl: "kat" }, "en")).toBe("cat");
  });

  it("returns the translation when present", () => {
    expect(pick("cat", { nl: "kat" }, "nl")).toBe("kat");
  });

  it("falls back to the base value when the translation is missing", () => {
    expect(pick("cat", undefined, "nl")).toBe("cat");
    expect(pick("cat", {}, "nl")).toBe("cat");
  });
});

describe("localize", () => {
  const node = {
    label: "Pre-Lesson A",
    sections: [],
    title: "Hi",
    titleTranslations: { nl: "Hoi" },
    items: [{ english: "cat", englishTranslations: { nl: "kat" } }, { english: "dog" }],
  };

  it("is the identity for English", () => {
    expect(localize(node, "en")).toBe(node);
  });

  it("swaps translated fields deeply, keeps untranslated ones, translates labels", () => {
    const nl = localize(node, "nl");
    expect(nl.title).toBe("Hoi");
    expect(nl.label).toBe("Introductie A");
    expect(nl.items.map((i) => i.english)).toEqual(["kat", "dog"]);
    expect(node.title).toBe("Hi");
  });

  it("matches the longest label prefix first", () => {
    expect(localizeLabel("Kanji Lesson 2", "nl")).toBe("Kanjiles 2");
    expect(localizeLabel("Lesson 12", "nl")).toBe("Les 12");
  });
});

describe("section titles survive loading", () => {
  it("shows the Dutch culture-clip title", async () => {
    const { jfz1 } = await import("@/content/books/jfz-1");
    const { localizeBook } = await import("./localize");
    expect(localizeBook(jfz1, "nl").units[0].sections[0].title).toBe(
      "De drie Japanse schriftsystemen",
    );
  });
});
