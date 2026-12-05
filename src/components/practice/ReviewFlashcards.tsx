import { Furigana } from "@/components/Furigana";
import { localize } from "@/content/localize";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { KanaEntry } from "@/lib/kana-index";
import { entryAnswer, entryReadings } from "@/lib/kana-index";
import {
  getSrsItem,
  rateSrsItem,
  undoSrsRating,
  type SrsItem,
  type SrsItemType,
  type SrsRating,
} from "@/lib/progress-store";
import { type VocabEntry, vocabId } from "@/lib/vocab-index";
import { ReportButton } from "@/components/lesson/ReportButton";
import { ExampleWords } from "@/components/lesson/ExampleWords";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useCoarsePointer } from "@/hooks/use-coarse-pointer";
import { shortcutTargetOk } from "@/lib/shortcuts";
import type { VocabDirection } from "./VocabFlashcards";
import { t, useT } from "@/lib/i18n";
import { review as dict } from "@/lib/i18n/review";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/languages";

/** One card in a review session, for any deck (kana, kanji, vocabulary). */
export type ReviewCard = {
  /** The SRS item id (the character, or the vocabulary id). */
  id: string;
  /** Which SRS deck this card rates into — cards from different decks can share one session. */
  itemType: SrsItemType;
  front: ReactNode;
  back: ReactNode;
  frontLabel: string;
  backLabel: string;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
  report?: ReactNode;
  /** Where this card's word/character was introduced, for a "Go to lesson" link. */
  lessonHref: { bookId: string; unitId: string };
};

/** Review cards for kana and kanji practice. */
export function kanaReviewCards(
  entries: KanaEntry[],
  itemType: SrsItemType,
  lang: LanguageCode = DEFAULT_LANGUAGE,
): ReviewCard[] {
  return entries.map((card) => {
    const d = localize(card, lang); // display copy; ids/report stay on `card`
    return {
      id: card.char,
      itemType,
      front: <span className="jp text-8xl text-foreground">{card.char}</span>,
      back: (
        <span className="flex flex-col items-center gap-2">
          <span className="font-display text-5xl text-accent">{entryAnswer(card, lang)}</span>
          {entryReadings(card) ? (
            <span className="jp text-base text-muted-foreground">{entryReadings(card)}</span>
          ) : null}
          {card.script === "kanji" ? (
            <span className="text-left">
              <ExampleWords words={d.example_words ?? []} max={3} />
            </span>
          ) : null}
        </span>
      ),
      frontLabel: card.char,
      backLabel: entryAnswer(card, lang),
      lessonHref: { bookId: card.bookId, unitId: card.unitId },
      footerLeft: t(dict, lang, "strokeCount", { n: card.stroke_count }),
      footerRight: (
        <>
          {t(dict, lang, "introducedIn")}{" "}
          <span className="text-foreground">
            {d.unitLabel} — {d.unitTitle}
          </span>
        </>
      ),
      report: (
        <ReportButton
          sectionType={`practice_${itemType}_review`}
          itemType={itemType === "kanji" ? "kanji_character" : "kana_character"}
          itemId={card.char}
          label={`${card.char} · ${entryAnswer(card)}`}
          snapshot={card}
          context={{
            bookId: card.bookId,
            unitId: card.unitId,
            unitLabel: card.unitLabel,
            unitTitle: card.unitTitle,
          }}
        />
      ),
    };
  });
}

/**
 * Review cards for vocabulary: the Japanese on the front, meaning and reading
 * on the back — or, when `mixedDirection` is on, about half the cards (chosen
 * randomly per session) ask for the Japanese word given its English meaning.
 */
export function vocabReviewCards(
  words: VocabEntry[],
  mixedDirection: boolean,
  lang: LanguageCode = DEFAULT_LANGUAGE,
): ReviewCard[] {
  return words.map((w) => {
    const d = localize(w, lang); // display copy; ids/report stay on `w`
    const face = w.kanji || w.kana;
    const direction: VocabDirection =
      mixedDirection && Math.random() < 0.5 ? "en-to-jp" : "jp-to-en";
    const jpFace = (
      <span className="jp text-6xl text-foreground">
        <Furigana text={face} reading={w.kanji ? w.kana : undefined} />
      </span>
    );
    const card = {
      id: vocabId(w),
      itemType: "vocabulary" as const,
      front: jpFace,
      back: (
        <span className="flex flex-col items-center gap-2 text-center">
          <span className="font-display text-3xl text-accent">{d.english}</span>
          <span className="jp text-base text-muted-foreground">
            {w.kanji ? `${w.kana} · ` : ""}
            {w.romaji}
          </span>
        </span>
      ),
      frontLabel: face,
      backLabel: d.english,
      lessonHref: { bookId: w.bookId, unitId: w.unitId },
      footerLeft: d.theme,
      footerRight: (
        <>
          {t(dict, lang, "introducedIn")}{" "}
          <span className="text-foreground">
            {d.unitLabel} — {d.unitTitle}
          </span>
        </>
      ),
      report: (
        <ReportButton
          sectionType="review_vocabulary"
          itemType="vocabulary_word"
          itemId={vocabId(w)}
          label={`${face} · ${w.english}`}
          snapshot={w}
          context={{
            bookId: w.bookId,
            unitId: w.unitId,
            unitLabel: w.unitLabel,
            unitTitle: w.unitTitle,
          }}
        />
      ),
    };
    if (direction === "jp-to-en") return card;
    return {
      ...card,
      front: <span className="font-display text-3xl text-foreground">{d.english}</span>,
      back: jpFace,
      frontLabel: d.english,
      backLabel: face,
    };
  });
}

const RATINGS: {
  value: SrsRating;
  labelKey: string;
  hintKey: string;
  key: string;
  cls: string;
}[] = [
  {
    value: "again",
    labelKey: "ratingAgain",
    hintKey: "ratingAgainHint",
    key: "1",
    cls: "bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/30",
  },
  {
    value: "hard",
    labelKey: "ratingHard",
    hintKey: "ratingHardHint",
    key: "2",
    cls: "bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/30",
  },
  {
    value: "good",
    labelKey: "ratingGood",
    hintKey: "ratingGoodHint",
    key: "3",
    cls: "bg-primary/10 text-primary hover:bg-primary/20 border-primary/30",
  },
  {
    value: "easy",
    labelKey: "ratingEasy",
    hintKey: "ratingEasyHint",
    key: "4",
    cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30",
  },
];

/** How many times one card may come back after "Again" within a session. */
const MAX_REQUEUES = 2;

/**
 * One spaced-repetition session. The queue is fixed when the session starts
 * (rating a card changes what's due, which must not reshuffle the session);
 * "Again" puts the card back near the end of this session when that's turned
 * on in Settings → Study.
 */
export function ReviewFlashcards({
  cards,
  onRestart,
  emptyMessage,
}: {
  cards: ReviewCard[];
  onRestart?: () => void;
  emptyMessage?: string;
}) {
  const { study } = useTheme();
  const tr = useT(dict);
  const touch = useCoarsePointer();
  const [queue, setQueue] = useState<ReviewCard[]>(() => shuffle(cards));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [tally, setTally] = useState<Record<SrsRating, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const requeued = useRef<Record<string, number>>({});
  // One entry per rating, newest last, so "Previous card" can undo it.
  const history = useRef<
    { card: ReviewCard; rating: SrsRating; prev: SrsItem | undefined; requeued: boolean }[]
  >([]);
  const started = useRef(false);

  // Progress loads after the first render: adopt the cards once they arrive,
  // as long as the session hasn't started.
  useEffect(() => {
    if (!started.current && queue.length === 0 && cards.length > 0) setQueue(shuffle(cards));
  }, [cards, queue.length]);

  const done = i >= queue.length;
  const card = done ? null : queue[i];
  const reviewed = Object.values(tally).reduce((a, b) => a + b, 0);

  const rate = useCallback(
    (r: SrsRating) => {
      if (!card) return;
      started.current = true;
      const prev = getSrsItem(card.itemType, card.id);
      rateSrsItem(card.itemType, card.id, r);
      setTally((t) => ({ ...t, [r]: t[r] + 1 }));
      const requeue =
        r === "again" && study.requeueAgain && (requeued.current[card.id] ?? 0) < MAX_REQUEUES;
      if (requeue) {
        requeued.current[card.id] = (requeued.current[card.id] ?? 0) + 1;
        setQueue((q) => [...q, card]);
      }
      history.current.push({ card, rating: r, prev, requeued: requeue });
      setFlipped(false);
      setI((n) => n + 1);
    },
    [card, study.requeueAgain],
  );

  // Undo the last rating and show that card again, answer side up, to re-rate.
  const back = useCallback(() => {
    const last = history.current.pop();
    if (!last) return;
    undoSrsRating(last.card.itemType, last.card.id, last.prev);
    setTally((t) => ({ ...t, [last.rating]: t[last.rating] - 1 }));
    if (last.requeued) {
      requeued.current[last.card.id] -= 1;
      // Undo is newest-first, so this rating's requeue is still the last entry.
      setQueue((q) => q.slice(0, -1));
    }
    setI((n) => n - 1);
    setFlipped(true);
  }, []);

  const backButton =
    i > 0 ? (
      <div className="flex justify-center">
        <button
          type="button"
          onClick={back}
          className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {tr("previousCard")}
        </button>
      </div>
    ) : null;

  // Each new card takes focus, so Space/Enter flip it straight away.
  const flipRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    flipRef.current?.focus({ preventScroll: true });
  }, [i]);

  // Keyboard: Space/Enter/F flip; 1-4 rate (only when flipped).
  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => {
      // Space/Enter on the focused card already flips it as a button press.
      if (e.target === flipRef.current && (e.key === " " || e.key === "Enter")) return;
      if (!shortcutTargetOk(e, flipRef.current)) return;
      if (!flipped && (e.key === " " || e.key === "Enter" || e.key === "f" || e.key === "F")) {
        e.preventDefault();
        setFlipped(true);
        return;
      }
      if (flipped) {
        const match = RATINGS.find((r) => r.key === e.key);
        if (match) {
          e.preventDefault();
          rate(match.value);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, flipped, rate]);

  if (queue.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
        {emptyMessage ?? tr("defaultEmptyMessage")}
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-lg border border-border bg-card shadow-sheet p-8 text-center">
        <p className="font-display text-2xl text-foreground">{tr("sessionComplete")}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {tr("reviewedSummary", {
            reviewed,
            again: tally.again,
            againLabel: tr("ratingAgain"),
            hard: tally.hard,
            hardLabel: tr("ratingHard"),
            good: tally.good,
            goodLabel: tr("ratingGood"),
            easy: tally.easy,
            easyLabel: tr("ratingEasy"),
          })}
        </p>
        {onRestart ? (
          <button
            type="button"
            onClick={onRestart}
            className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {tr("startAnotherSession")}
          </button>
        ) : null}
        <div className="mt-2">{backButton}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          {tr("cardCounter", { i: i + 1, total: queue.length })}
          {card!.report}
          <Link
            to="/learn/$bookId/$unitId"
            params={{ bookId: card!.lessonHref.bookId, unitId: card!.lessonHref.unitId }}
            className="text-muted-foreground underline hover:text-foreground"
          >
            {tr("goToLesson")}
          </Link>
        </span>
        <span>
          {touch
            ? flipped
              ? tr("howWellRecall")
              : tr("tapToReveal")
            : flipped
              ? tr("rateInstructions", {
                  again: tr("ratingAgain"),
                  hard: tr("ratingHard"),
                  good: tr("ratingGood"),
                  easy: tr("ratingEasy"),
                })
              : tr("spaceEnterReveals")}
        </span>
      </div>
      {/* Keyed per card: a new card mounts face-down instead of fading out the next card's answer. */}
      <button
        key={i}
        type="button"
        ref={flipRef}
        data-flip
        onClick={() => setFlipped((f) => !f)}
        aria-label={
          flipped
            ? tr("flipAriaFlipped", { back: card!.backLabel, front: card!.frontLabel })
            : tr("flipAriaUnflipped", { front: card!.frontLabel })
        }
        aria-pressed={flipped}
        className="group relative flex min-h-64 w-full items-center justify-center rounded-2xl border border-border bg-card shadow-sheet p-4 transition-[border-color,box-shadow,translate] hover:border-accent hover:shadow-lift active:translate-y-px"
      >
        <span
          className={`transition-opacity ${flipped ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        >
          {card!.front}
        </span>
        <span
          className={`absolute inset-0 flex items-center justify-center p-4 transition-opacity ${flipped ? "opacity-100" : "opacity-0"}`}
          aria-hidden="true"
        >
          {card!.back}
        </span>
      </button>
      {card!.footerLeft || card!.footerRight ? (
        <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
          <span>{card!.footerLeft}</span>
          <span className="text-right">{card!.footerRight}</span>
        </div>
      ) : null}
      <div role="group" aria-label={tr("rateGroupLabel")} className="grid grid-cols-4 gap-2">
        {RATINGS.map((r) => (
          <button
            key={r.value}
            type="button"
            disabled={!flipped}
            onClick={() => rate(r.value)}
            aria-label={tr("ratingAria", {
              label: tr(r.labelKey),
              hint: tr(r.hintKey),
              key: r.key,
            })}
            aria-keyshortcuts={r.key}
            className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${r.cls}`}
          >
            <span className="block">
              {touch ? null : <span className="mr-1 text-[0.65rem] opacity-60">{r.key}</span>}
              {tr(r.labelKey)}
            </span>
            <span className="mt-0.5 block text-[0.65rem] font-normal opacity-70">
              {tr(r.hintKey)}
            </span>
          </button>
        ))}
      </div>
      {backButton}
    </div>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
