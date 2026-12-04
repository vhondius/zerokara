import { describe, expect, it } from "vitest";
import { pick } from "./localize";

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
