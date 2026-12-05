import { Furigana } from "@/components/Furigana";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ColorBlock } from "@/components/theme/ColorScope";
import { SECTION_COLORS } from "@/lib/theme-colors";
import { useT } from "@/lib/i18n";
import { practice as dict } from "@/lib/i18n/practice";

export const Route = createFileRoute("/practice/")({
  head: () => ({
    meta: [
      { title: "Practice — Kana & Kanji" },
      {
        name: "description",
        content: "Flashcards, quizzes, and stroke tracing for hiragana, katakana, and kanji.",
      },
      { property: "og:title", content: "Practice — Kana & Kanji" },
      {
        property: "og:description",
        content: "Flashcards, quizzes, and stroke tracing for hiragana, katakana, and kanji.",
      },
      { property: "og:url", content: "/practice" },
    ],
    links: [{ rel: "canonical", href: "/practice" }],
  }),
  component: PracticeIndex,
});

const scripts = [
  {
    to: "/practice/hiragana" as const,
    labelKey: "hiraganaLabel",
    jp: "ひらがな",
    noteKey: "hiraganaNote",
    ready: true,
  },
  {
    to: "/practice/katakana" as const,
    labelKey: "katakanaLabel",
    jp: "カタカナ",
    noteKey: "katakanaNote",
    ready: true,
  },
  {
    to: "/practice/kanji" as const,
    labelKey: "kanjiLabel",
    jp: "漢字",
    noteKey: "kanjiNote",
    ready: true,
  },
  {
    to: "/practice/vocabulary" as const,
    labelKey: "vocabularyLabel",
    jp: "単語",
    noteKey: "vocabularyNote",
    ready: true,
  },
] as const;

function PracticeIndex() {
  const t = useT(dict);
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display text-4xl text-foreground">{t("title")}</h1>
      <p className="mt-2 text-muted-foreground">{t("subtitle")}</p>

      <div className="mt-10 grid gap-4 auto-rows-fr md:grid-cols-2">
        {scripts.map((s) => (
          <ColorBlock
            key={s.to}
            color={
              s.to === "/practice/kanji"
                ? SECTION_COLORS.kanji
                : s.to === "/practice/vocabulary"
                  ? SECTION_COLORS.reference
                  : SECTION_COLORS.hiragana
            }
          >
            <Link
              to={s.to}
              className={`block h-full rounded-xl border p-6 transition-[border-color,box-shadow,translate] ${s.ready ? "border-border bg-card shadow-sheet hover:border-accent hover:shadow-lift active:translate-y-px" : "border-dashed border-border bg-card/40"}`}
            >
              <div className="jp text-3xl text-accent">
                <Furigana text={s.jp} />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="font-display text-xl text-foreground">{t(s.labelKey)}</span>
                {!s.ready ? (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] uppercase tracking-wide text-muted-foreground">
                    {t("later")}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t(s.noteKey)}</p>
            </Link>
          </ColorBlock>
        ))}
      </div>

      {/* Legal/license attribution — left English-only by design, same as SEO
          metadata, to avoid any risk of mistranslating license terms. */}
      <section className="mt-16 border-t border-border pt-6 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Credits</p>
        <p className="mt-2 max-w-2xl">
          Stroke animation and tracing use{" "}
          <a
            href="https://hanziwriter.org"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground"
          >
            Hanzi Writer
          </a>{" "}
          with hiragana stroke data from{" "}
          <a
            href="https://github.com/hy2k/kana-svg-data"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground"
          >
            kana-svg-data
          </a>{" "}
          (LGPL-3.0+), derived from the{" "}
          <a
            href="https://github.com/parsimonhi/animCJK"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground"
          >
            animCJK
          </a>{" "}
          project and originally the{" "}
          <a
            href="https://github.com/skishore/makemeahanzi"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground"
          >
            Make Me a Hanzi
          </a>{" "}
          data set. Kanji stroke data, in Japanese stroke order, also comes from animCJK (Arphic
          Public License).
        </p>
      </section>
    </div>
  );
}
