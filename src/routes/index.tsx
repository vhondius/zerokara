import { Furigana } from "@/components/Furigana";
import { Link, createFileRoute } from "@tanstack/react-router";
import { FirstRunCard, TodayCard } from "@/components/home/TodayCard";
import { useT } from "@/lib/i18n";
import { home as dict } from "@/lib/i18n/home";

const TITLE = "Zerokara — a personal Japanese From Zero study companion";
const DESC =
  "Grammar and hiragana in the order the book teaches them, plus standalone flashcards, quizzes, and stroke tracing for kana and kanji.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Landing,
});

function Landing() {
  const t = useT(dict);
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="jp text-accent">ゼロカラ</span>
        <span>· {t("tagline")}</span>
      </div>
      <h1 className="mt-6 font-display text-5xl leading-tight text-foreground md:text-6xl">
        {t("heroTitle")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{t("heroDesc")}</p>

      <FirstRunCard />
      <TodayCard />

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Link
          to="/learn"
          className="group rounded-xl border border-border bg-card shadow-sheet p-6 transition-[border-color,box-shadow,translate] hover:border-accent hover:shadow-lift active:translate-y-px"
        >
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl text-foreground">{t("courseTitle")}</h2>
            <span className="jp text-3xl text-accent">
              <Furigana text="課" />
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t("courseDesc")}</p>
          <span className="mt-4 inline-block text-sm font-medium text-accent group-hover:underline">
            {t("courseCta")}
          </span>
        </Link>

        <Link
          to="/review"
          className="group rounded-xl border border-border bg-card shadow-sheet p-6 transition-[border-color,box-shadow,translate] hover:border-accent hover:shadow-lift active:translate-y-px"
        >
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl text-foreground">{t("reviewTitle")}</h2>
            <span className="jp text-3xl text-accent">
              <Furigana text="復" />
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t("reviewDesc")}</p>
          <span className="mt-4 inline-block text-sm font-medium text-accent group-hover:underline">
            {t("reviewCta")}
          </span>
        </Link>

        <Link
          to="/practice"
          className="group rounded-xl border border-border bg-card shadow-sheet p-6 transition-[border-color,box-shadow,translate] hover:border-accent hover:shadow-lift active:translate-y-px"
        >
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl text-foreground">{t("practiceTitle")}</h2>
            <span className="jp text-3xl text-accent">
              <Furigana text="練" />
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t("practiceDesc")}</p>
          <span className="mt-4 inline-block text-sm font-medium text-accent group-hover:underline">
            {t("practiceCta")}
          </span>
        </Link>
      </div>
    </div>
  );
}
