import type { LanguageCode } from "@/lib/languages";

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
