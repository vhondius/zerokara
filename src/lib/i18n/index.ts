import { useTheme } from "@/components/theme/ThemeProvider";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/languages";

export type Vars = Record<string, string | number | boolean>;
export type Dict = Record<string, string | ((vars: Vars) => string)>;
/** One feature area's strings, keyed by language. Every language must be present — add a new entry here when `LanguageCode` grows. */
export type AreaDict = Record<LanguageCode, Dict>;

function interpolate(s: string, vars?: Vars): string {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Looks up `key` in `area` for `lang`, falling back to English if missing there. */
export function t(area: AreaDict, lang: LanguageCode, key: string, vars?: Vars): string {
  const entry = area[lang]?.[key] ?? area[DEFAULT_LANGUAGE][key];
  if (entry === undefined) return key;
  return typeof entry === "function" ? entry(vars ?? {}) : interpolate(entry, vars);
}

/** English and Dutch are both simple singular/plural languages — one rule covers both. */
export function plural(n: number, singular: string, pluralForm: string): string {
  return n === 1 ? singular : pluralForm;
}

/** Bound translator for the active UI language: `const tt = useT(area); tt("key", vars)`. */
export function useT(area: AreaDict) {
  const { language } = useTheme();
  return (key: string, vars?: Vars) => t(area, language, key, vars);
}
