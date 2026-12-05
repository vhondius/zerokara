import { createPortal } from "react-dom";
import { useTheme } from "@/components/theme/ThemeProvider";
import { t } from "@/lib/i18n";
import { settings as dict } from "@/lib/i18n/settings";
import { LANGUAGES } from "@/lib/languages";

/** First launch only: asks which language to use before anything else. */
export function LanguageChoiceDialog() {
  const { hydrated, languageChosen, setLanguage } = useTheme();
  if (!hydrated || languageChosen || typeof document === "undefined") return null;
  // No language is known yet, so the heading is shown in every language.
  const heading = LANGUAGES.map((l) => t(dict, l.code, "chooseLanguage")).join(" / ");

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-foreground/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
    >
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-5 shadow-held">
        <h2 className="font-display text-lg text-foreground">{heading}</h2>
        <div className="mt-4 grid gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              lang={l.code}
              onClick={() => setLanguage(l.code)}
              className="rounded-md border border-border px-4 py-3 text-left text-foreground hover:border-accent"
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
