import type { LanguageCode } from "@/lib/languages";
import type { Book } from "./schema";

/**
 * Resolves a translatable content field for the active language, falling
 * back to the English base value when that language's translation isn't
 * filled in yet (content is translated incrementally, book by book).
 */
export function pick<T>(
  base: T,
  translations: Partial<Record<LanguageCode, T>> | undefined,
  lang: LanguageCode,
): T {
  if (lang === "en") return base;
  return translations?.[lang] ?? base;
}

const SUFFIX = "Translations";

/**
 * Deep copy of a content node with every `<field>` replaced by its
 * `<field>Translations[lang]` where one exists, so renderers keep reading the
 * base field names (`english`, `title`, ...) and get the active language.
 * English returns the node unchanged.
 */
export function localize<T>(node: T, lang: LanguageCode): T {
  if (lang === "en" || node === null || typeof node !== "object") return node;
  if (Array.isArray(node)) return node.map((n) => localize(n, lang)) as T;
  const src = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) out[k] = localize(v, lang);
  for (const k of Object.keys(src)) {
    if (!k.endsWith(SUFFIX)) continue;
    const tr = (src[k] as Partial<Record<LanguageCode, unknown>> | undefined)?.[lang];
    if (tr !== undefined) out[k.slice(0, -SUFFIX.length)] = tr;
  }
  if (typeof src.label === "string" && "sections" in src)
    out.label = localizeLabel(src.label, lang); // units only
  if (typeof src.unitLabel === "string") out.unitLabel = localizeLabel(src.unitLabel, lang); // practice entries
  return out as T;
}

// Unit labels are formulaic ("Lesson 3", "Pre-Lesson B"), so they're
// translated by prefix rather than per-unit content fields.
const LABEL_PREFIXES: Partial<Record<LanguageCode, [string, string][]>> = {
  nl: [
    ["Pre-Lesson ", "Introductie "],
    ["Kanji Lesson ", "Kanjiles "],
    ["Lesson ", "Les "],
    ["The Basics", "De basis"],
    ["Workbook", "Werkboek"],
  ],
};

export function localizeLabel(label: string, lang: LanguageCode): string {
  for (const [en, tr] of LABEL_PREFIXES[lang] ?? []) {
    if (label.startsWith(en)) return tr + label.slice(en.length);
  }
  return label;
}

const bookCache = new Map<string, Book>();

/** Cached per book+language, so object identity is stable across renders. */
export function localizeBook(book: Book, lang: LanguageCode): Book {
  if (lang === "en") return book;
  const key = `${book.id}:${lang}`;
  let hit = bookCache.get(key);
  if (!hit) bookCache.set(key, (hit = localize(book, lang)));
  return hit;
}
