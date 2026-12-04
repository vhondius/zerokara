import { Furigana } from "@/components/Furigana";
import { useMemo, useState } from "react";
import { allHiragana, allKatakana } from "@/lib/kana-index";
import { allVocabulary, vocabId } from "@/lib/vocab-index";
import { useCompletedUnits } from "@/hooks/use-completed-units";
import { useReviewSession } from "@/hooks/use-srs";
import { ColorScope } from "@/components/theme/ColorScope";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SECTION_COLORS } from "@/lib/theme-colors";
import {
  ReviewFlashcards,
  kanaReviewCards,
  vocabReviewCards,
  type ReviewCard,
} from "./ReviewFlashcards";
import { useT } from "@/lib/i18n";
import { review as dict } from "@/lib/i18n/review";

/**
 * One blended Anki-style deck across vocabulary, hiragana, and katakana —
 * always scoped to what's been introduced by a completed unit. Kanji isn't
 * part of this deck (its own SRS data keeps accumulating, just unsurfaced).
 */
export function ReviewPractice() {
  const completed = useCompletedUnits();
  const { study, language } = useTheme();
  const t = useT(dict);

  const vocab = useMemo(
    () => allVocabulary().filter((w) => completed.has(`${w.bookId}:${w.unitId}`)),
    [completed],
  );
  const hiragana = useMemo(
    () => allHiragana().filter((e) => completed.has(`${e.bookId}:${e.unitId}`)),
    [completed],
  );
  const katakana = useMemo(
    () => allKatakana().filter((e) => completed.has(`${e.bookId}:${e.unitId}`)),
    [completed],
  );

  const vocabSession = useReviewSession(vocab, "vocabulary", vocabId);
  const hiraganaSession = useReviewSession(hiragana, "kana", (k) => k.char);
  const katakanaSession = useReviewSession(katakana, "kana", (k) => k.char);
  const [sessionKey, setSessionKey] = useState(0);

  const cards: ReviewCard[] = [
    ...vocabReviewCards(vocabSession.cards, study.mixedDirection, language),
    ...kanaReviewCards(hiraganaSession.cards, "kana", language),
    ...kanaReviewCards(katakanaSession.cards, "kana", language),
  ];
  const due = vocabSession.due + hiraganaSession.due + katakanaSession.due;
  const fresh = vocabSession.fresh + hiraganaSession.fresh + katakanaSession.fresh;
  // Cards exist but the daily limits hold them back: say so, rather than "nothing due".
  const emptyMessage =
    due + fresh === 0
      ? undefined
      : due === 0 && study.newPerDay === 0
        ? t("newCardsZero")
        : t("limitReached", { n: due + fresh });

  return (
    <ColorScope color={SECTION_COLORS.review}>
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="flex items-baseline gap-4">
          <span className="jp text-5xl text-accent">
            <Furigana text="復習" />
          </span>
          <h1 className="font-display text-4xl text-foreground">{t("pageTitle")}</h1>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{t("pageDesc")}</p>
        <p className="mt-4 text-xs text-muted-foreground">
          {t("cardsToday", { cards: cards.length, due, fresh })}
        </p>

        <div className="mt-8">
          <ReviewFlashcards
            key={sessionKey}
            cards={cards}
            onRestart={() => setSessionKey((k) => k + 1)}
            emptyMessage={emptyMessage}
          />
        </div>
      </div>
    </ColorScope>
  );
}
