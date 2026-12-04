import { Furigana } from "@/components/Furigana";
import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { allKanji, type KanaEntry } from "@/lib/kana-index";
import { useCompletedUnits } from "@/hooks/use-completed-units";
import { useMistakeItems } from "@/hooks/use-mistakes";
import { Flashcards } from "./Flashcards";
import { KanaQuiz } from "./KanaQuiz";
import { StrokeTrace } from "./StrokeTrace";
import { useT } from "@/lib/i18n";
import { kanaPractice as dict } from "@/lib/i18n/kana-practice";

type Mode = "flashcards" | "quiz" | "mistakes" | "trace";
type Scope = "all" | "introduced";

export function KanjiPractice() {
  const t = useT(dict);
  const [mode, setMode] = useState<Mode>("flashcards");
  const [scope, setScope] = useState<Scope>("introduced");
  const completed = useCompletedUnits();

  const all = useMemo(() => allKanji(), []);
  const introduced = useMemo<KanaEntry[]>(
    () => all.filter((e) => completed.has(`${e.bookId}:${e.unitId}`)),
    [all, completed],
  );
  const pool = scope === "all" ? all : introduced;
  const mistakeItems = useMistakeItems(pool, "kanji", (e) => e.char);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link
        to="/practice"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {t("allPracticeBack")}
      </Link>
      <div className="mt-6 flex items-baseline gap-4">
        <span className="jp text-5xl text-accent">
          <Furigana text="漢字" />
        </span>
        <h1 className="font-display text-4xl text-foreground">{t("kanjiTitle")}</h1>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{t("kanjiDesc")}</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-md border border-border bg-background p-0.5 text-sm">
          {(
            [
              { v: "flashcards", label: t("flashcardsLabel") },
              { v: "quiz", label: t("quizLabel") },
              { v: "mistakes", label: t("mistakesLabel", { n: mistakeItems.length }) },
              { v: "trace", label: t("traceLabel") },
            ] as { v: Mode; label: string }[]
          ).map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => setMode(o.v)}
              className={`rounded px-3 py-1.5 transition-colors ${mode === o.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-md border border-border bg-background p-0.5 text-xs">
          {(
            [
              { v: "introduced", label: t("introducedSoFar", { n: introduced.length }) },
              { v: "all", label: t("allCount", { n: all.length }) },
            ] as { v: Scope; label: string }[]
          ).map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => setScope(o.v)}
              className={`rounded px-3 py-1.5 transition-colors ${scope === o.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {scope === "introduced" && introduced.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          {t("noKanjiUnlockedPrefix")}
          <Link to="/learn" className="text-foreground underline">
            {t("learnLink")}
          </Link>{" "}
          {t("noKanjiUnlockedSuffix")}
        </div>
      ) : (
        <div className="mt-8">
          {mode === "flashcards" ? <Flashcards cards={pool} /> : null}
          {mode === "quiz" ? <KanaQuiz pool={pool} /> : null}
          {mode === "trace" ? <StrokeTrace entries={pool} /> : null}
          {mode === "mistakes" ? (
            <KanaQuiz pool={mistakeItems} emptyMessage={t("noMistakes")} />
          ) : null}
        </div>
      )}
    </div>
  );
}
