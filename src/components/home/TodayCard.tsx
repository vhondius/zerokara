import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useProgressTick } from "@/hooks/use-unit-progress";
import { useTheme } from "@/components/theme/ThemeProvider";
import { buildReviewSession } from "@/hooks/use-srs";
import { bookStatus, currentBook, unitExerciseIds } from "@/lib/book-progress";
import { getState } from "@/lib/progress-store";
import { allHiragana, allKatakana } from "@/lib/kana-index";
import { allVocabulary, vocabId } from "@/lib/vocab-index";
import { daysAway, planFor } from "@/lib/study-plan";
import { useT } from "@/lib/i18n";
import { home as dict } from "@/lib/i18n/home";

const WELCOME_KEY = "zerokara.welcome.v1";
const AWAY_DAYS = 7;

/** First visit: what the course is and where to start. Dismissed for good once closed. */
export function FirstRunCard() {
  const t = useT(dict);
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(WELCOME_KEY);
      const hasProgress = Object.keys(getState().units).length > 0;
      setShow(!seen && !hasProgress);
    } catch {
      setShow(false);
    }
  }, []);
  if (!show) return null;
  const dismiss = () => {
    setShow(false);
    try {
      window.localStorage.setItem(WELCOME_KEY, "1");
    } catch {
      /* it'll just show again next time */
    }
  };
  return (
    <div className="mt-8 rounded-xl border border-accent/50 bg-card shadow-sheet p-5">
      <div className="flex items-start justify-between gap-4">
        <p className="font-display text-xl text-foreground">{t("firstRunTitle")}</p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("firstRunDismiss")}
          className="text-muted-foreground hover:text-foreground"
        >
          ✕
        </button>
      </div>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        <li>{t("firstRunLine1")}</li>
        <li>{t("firstRunLine2")}</li>
        <li>{t("firstRunLine3")}</li>
      </ul>
      <Link
        to="/learn"
        onClick={dismiss}
        className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        {t("firstRunCta")}
      </Link>
    </div>
  );
}

/**
 * Today's plan: a lesson day or a review day (alternating, per Settings →
 * Study), plus a welcome back after a week or more away. A suggestion only:
 * both stay available.
 */
export function TodayCard() {
  const t = useT(dict);
  const { hydrated } = useProgressTick();
  const { study } = useTheme();
  if (!hydrated) return null;

  const state = getState();
  if (Object.keys(state.units).length === 0) return null; // the first-run card covers this

  const done = (e: { bookId: string; unitId: string }) =>
    !!state.units[`${e.bookId}:${e.unitId}`]?.completed;
  const reviewTotal =
    buildReviewSession(allHiragana().filter(done), "kana", (k) => k.char, study).cards.length +
    buildReviewSession(allKatakana().filter(done), "kana", (k) => k.char, study).cards.length +
    buildReviewSession(allVocabulary().filter(done), "vocabulary", vocabId, study).cards.length;

  const book = currentBook();
  const next = book ? bookStatus(book).firstIncomplete : undefined;
  // A part-done lesson says what's left: moving on to later lessons doesn't finish it.
  const nextIds = next ? unitExerciseIds(next) : [];
  const answered =
    next && book ? state.units[`${book.id}:${next.id}`]?.exercise_results : undefined;
  const left = nextIds.filter((id) => !answered?.[id]).length;
  const leftNote = left > 0 && left < nextIds.length ? t("leftNote", { n: left }) : null;

  const plan = planFor(study.pattern);
  const away = daysAway();
  const welcomeBack = away !== null && away >= AWAY_DAYS;
  // Nothing to review means it's a lesson day after all.
  const today = plan === "review" && reviewTotal === 0 ? "lesson" : plan;

  const lessonLink =
    book && next ? (
      <Link
        to="/learn/$bookId/$unitId"
        params={{ bookId: book.id, unitId: next.id }}
        className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        {leftNote
          ? t("finishWithNote", { label: next.label, leftNote })
          : t("continueLabel", { label: next.label })}
      </Link>
    ) : book ? (
      <Link
        to="/learn/$bookId/test"
        params={{ bookId: book.id }}
        className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        {t("takeBookTest", { title: book.title })}
      </Link>
    ) : null;
  const reviewLink =
    reviewTotal > 0 ? (
      <Link
        to="/review"
        className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        {t("reviewCards", { n: reviewTotal })}
      </Link>
    ) : null;
  // On a review day the lesson stays one tap away.
  const lessonAside =
    book && next ? (
      <Link
        to="/learn/$bookId/$unitId"
        params={{ bookId: book.id, unitId: next.id }}
        className="text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
      >
        {leftNote
          ? t("orFinish", { label: next.label, leftNote })
          : t("orContinue", { label: next.label })}
      </Link>
    ) : null;

  return (
    <div className="mt-8 rounded-xl border border-border bg-card shadow-sheet p-5">
      {welcomeBack ? (
        <>
          <p className="font-display text-xl text-foreground">{t("welcomeBack")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("awayDays", { n: away ?? 0 })}
            {next ? t("wasOn", { label: next.label, title: next.title }) : ""}
            {reviewTotal > 0
              ? t("startReview", { n: reviewTotal })
              : t("pickUpWhereLeftOff")}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">{reviewLink ?? lessonLink}</div>
        </>
      ) : (
        <>
          <p className="text-xs uppercase tracking-widest text-accent">{t("todayLabel")}</p>
          <p className="mt-1 font-display text-xl text-foreground">
            {today === "review"
              ? t("reviewDay")
              : today === "lesson"
                ? t("lessonDay")
                : t("lessonAndReview")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {today === "review"
              ? t("strengthen", { n: reviewTotal })
              : today === "lesson"
                ? next
                  ? leftNote
                    ? t("lessonFinish", { label: next.label, title: next.title, leftNote })
                    : t("lessonNextUp", { label: next.label, title: next.title })
                  : t("everyUnitDone")
                : (next
                    ? leftNote
                      ? t("bothFinish", { label: next.label, leftNote })
                      : t("bothNextUp", { label: next.label })
                    : "") + t("cardsToReview", { n: reviewTotal })}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {today === "review" ? reviewLink : lessonLink}
            {today === "both" ? reviewLink : null}
            {today === "review" ? lessonAside : null}
          </div>
        </>
      )}
    </div>
  );
}
