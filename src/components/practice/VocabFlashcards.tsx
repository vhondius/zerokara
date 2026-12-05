import { Furigana } from "@/components/Furigana";
import { localize } from "@/content/localize";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useState, type ReactNode } from "react";
import type { VocabWord } from "@/content/schema";
import { FlashcardDeck, type DeckCard } from "./Flashcards";
import { t, useT } from "@/lib/i18n";
import { vocabulary as dict } from "@/lib/i18n/vocabulary";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/languages";

/** The kana under the word, unless the hiragana already sits above its kanji (Settings). */
function KanaBelow({ kana }: { kana: string }) {
  const { furigana } = useTheme();
  return furigana ? null : <span className="jp text-lg text-muted-foreground">{kana}</span>;
}

export type VocabDirection = "jp-to-en" | "en-to-jp";

export function vocabCards(
  words: VocabWord[],
  direction: VocabDirection,
  footer?: (w: VocabWord, i: number) => { left?: ReactNode; right?: ReactNode },
  report?: (w: VocabWord, i: number) => ReactNode,
  lang: LanguageCode = DEFAULT_LANGUAGE,
): DeckCard[] {
  return words.map((raw, i) => {
    const w = localize(raw, lang); // display copy; footer/report get the raw word
    const face = w.kanji || w.kana;
    const f = footer?.(raw, i);
    const jpFront: DeckCard = {
      key: `${w.kana}-${i}`,
      report: report?.(raw, i),
      front: (
        <span className="flex flex-col items-center gap-1">
          <span className="jp text-5xl text-foreground">
            <Furigana text={face} reading={w.kanji ? w.kana : undefined} />
          </span>
          {w.kanji && w.kana && w.kanji !== w.kana ? <KanaBelow kana={w.kana} /> : null}
        </span>
      ),
      back: <span className="text-3xl">{w.romaji}</span>,
      sub: <span>{w.english}</span>,
      footerLeft: f?.left,
      footerRight: f?.right,
      frontLabel: t(dict, lang, "jpFrontLabel", { face }),
      backLabel: t(dict, lang, "jpBackLabel", { romaji: w.romaji, english: w.english }),
    };
    if (direction === "jp-to-en") return jpFront;
    return {
      ...jpFront,
      front: <span className="font-display text-3xl text-foreground">{w.english}</span>,
      back: (
        <span className="jp text-4xl">
          <Furigana text={face} reading={w.kanji ? w.kana : undefined} />
        </span>
      ),
      sub: <span>{w.romaji}</span>,
      frontLabel: t(dict, lang, "enFrontLabel", { english: w.english }),
      backLabel: t(dict, lang, "enBackLabel", { face, romaji: w.romaji }),
    };
  });
}

/** Inline per-lesson vocabulary flashcards, shown under a vocabulary table. */
export function VocabFlashcards({ words, label }: { words: VocabWord[]; label?: string }) {
  const { language } = useTheme();
  const t = useT(dict);
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<VocabDirection>("jp-to-en");

  if (words.length === 0) return null;

  return (
    <div className="mt-3 rounded-lg border border-border bg-background/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          {t("flashcardsLabel")}
          {label ? ` · ${label}` : ""}{" "}
          <span className="text-muted-foreground">({words.length})</span>
        </div>
        <div className="flex items-center gap-2">
          {open ? (
            <button
              type="button"
              onClick={() => setDirection((d) => (d === "jp-to-en" ? "en-to-jp" : "jp-to-en"))}
              className="rounded border border-input bg-background px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
            >
              {direction === "jp-to-en" ? t("directionJpToEn") : t("directionEnToJp")}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            {open ? t("hide") : t("practiceWords")}
          </button>
        </div>
      </div>
      {open ? (
        <div className="mt-4">
          <FlashcardDeck
            cards={vocabCards(words, direction, undefined, undefined, language)}
            compact
          />
        </div>
      ) : null}
    </div>
  );
}
