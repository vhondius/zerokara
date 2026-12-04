import { Furigana } from "@/components/Furigana";
import type { Section, VerbTable } from "@/content/schema";
import { ReportButton } from "../ReportButton";
import { ExampleRow, SectionShell } from "./shared";
import { useTheme } from "@/components/theme/ThemeProvider";
import { t, useT } from "@/lib/i18n";
import { lessonSections as dict } from "@/lib/i18n/lesson-sections";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/languages";

type Data = Extract<Section, { type: "grammar" }>;

/**
 * form_name values are open-ended (books use different form sets), so map the
 * known Japanese stems to their kana names first, then title-case the rest.
 * Only "potential" has an English label; the rest are Japanese grammar terms
 * already in kana, kept as-is regardless of UI language.
 */
function stems(lang: LanguageCode): [RegExp, string][] {
  return [
    [/^te_form/, "て-form"],
    [/^teiru/, "ています"],
    [/^tai/, "たい-form"],
    [/^ta_form/, "た-form"],
    [/^potential/, t(dict, lang, "potentialForm")],
    [/^masu/, "ます-form"],
  ];
}

function humanForm(name: string, lang: LanguageCode = DEFAULT_LANGUAGE): string {
  for (const [re, label] of stems(lang)) {
    if (re.test(name)) {
      const rest = name.replace(re, "").replace(/^_/, "");
      const suffix = rest.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      return suffix ? `${label} · ${suffix}` : label;
    }
  }
  return name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function Grammar({ section }: { section: Data }) {
  const tr = useT(dict);
  const verbTables = section.data.verb_tables ?? [];

  return (
    <SectionShell eyebrow={tr("eyebrowGrammar")} title={section.title}>
      <div className="space-y-6">
        {section.data.points.map((p) => (
          <article key={p.id}>
            <div className="flex items-baseline gap-3">
              <span className="whitespace-nowrap rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {p.id}
              </span>
              <h3 className="font-display text-lg text-foreground">
                <Furigana text={p.title} />
              </h3>
              <span className="ml-auto">
                <ReportButton
                  sectionType="grammar"
                  itemType="grammar_point"
                  itemId={p.id}
                  label={`${p.id} · ${p.title}`}
                  snapshot={p}
                />
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
              <Furigana text={p.explanation} />
            </p>
            {p.examples.length > 0 ? (
              <div className="mt-3 space-y-2">
                {p.examples.map((e, i) => (
                  <ExampleRow key={i} {...e} />
                ))}
              </div>
            ) : null}
          </article>
        ))}
      </div>

      {verbTables.length > 0 ? (
        <div className="mt-8 space-y-6">
          <h3 className="font-display text-lg text-foreground">
            {tr("verbConjugationsHeading")}
          </h3>
          {verbTables.map((verb, i) => (
            <VerbTableCard key={`${verb.dictionary_form}-${i}`} verb={verb} />
          ))}
        </div>
      ) : null}
    </SectionShell>
  );
}

function VerbTableCard({ verb }: { verb: VerbTable }) {
  const { language } = useTheme();
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-baseline gap-2 border-b border-border bg-muted/40 px-4 py-3">
        <span className="jp text-base font-medium text-foreground">
          <Furigana text={verb.dictionary_form} />
        </span>
        <span className="text-xs text-muted-foreground">
          {verb.romaji} · {verb.english}
        </span>
        {verb.verb_type && verb.verb_type !== "regular" ? (
          <span className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-[0.65rem] font-medium uppercase tracking-wide text-muted-foreground">
            {verb.verb_type}
          </span>
        ) : null}
        <span className={verb.verb_type && verb.verb_type !== "regular" ? "" : "ml-auto"}>
          <ReportButton
            sectionType="grammar"
            itemType="verb_table_entry"
            itemId={verb.dictionary_form}
            label={`${verb.dictionary_form} (${verb.romaji})`}
            snapshot={verb}
          />
        </span>
      </div>
      <ul className="divide-y divide-border">
        {verb.conjugations.map((f) => (
          <li key={f.form_name} className="px-4 py-2.5">
            <p className="text-xs text-muted-foreground">{humanForm(f.form_name, language)}</p>
            <div className="mt-0.5 grid grid-cols-2 items-baseline gap-x-4">
              <span className="jp min-w-0 text-base text-foreground">
                <Furigana text={f.kana} />
              </span>
              <span className="min-w-0 text-sm">
                <span className="block text-foreground/80">{f.english}</span>
                <span className="block text-muted-foreground">{f.romaji}</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
