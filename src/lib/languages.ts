/** Adding a language: extend this union and the array below, here only. */
export type LanguageCode = "en" | "nl";

export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "nl", label: "Nederlands" },
];

export const DEFAULT_LANGUAGE: LanguageCode = "en";

export function isLanguageCode(v: unknown): v is LanguageCode {
  return LANGUAGES.some((l) => l.code === v);
}
