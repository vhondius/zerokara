import { Furigana } from "@/components/Furigana";
import type { Section } from "@/content/schema";
import { ReportButton } from "../ReportButton";
import { ExampleRow, Prose, SectionShell } from "./shared";
import { useT } from "@/lib/i18n";
import { lessonSections as dict } from "@/lib/i18n/lesson-sections";

type Data = Extract<Section, { type: "special_usage" }>;

export function SpecialUsage({ section }: { section: Data }) {
  const t = useT(dict);
  const { body, examples, notes } = section.data;
  return (
    <SectionShell eyebrow={t("eyebrowSpecialUsage")} title={section.title}>
      {body ? <Prose>{body}</Prose> : null}
      {notes.length > 0 ? (
        <div className="space-y-4">
          {notes.map((n) => (
            <div key={n.id}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-base text-foreground">
                  <Furigana text={n.title} />
                </h3>
                <ReportButton
                  sectionType="special_usage"
                  itemType="usage_note"
                  itemId={n.id}
                  label={n.title}
                  snapshot={n}
                />
              </div>
              <Prose>
                <Furigana text={n.body} />
              </Prose>
            </div>
          ))}
        </div>
      ) : null}
      {examples.length > 0 ? (
        <div className="space-y-2">
          {examples.map((e, i) => (
            <ExampleRow key={i} {...e} />
          ))}
        </div>
      ) : null}
    </SectionShell>
  );
}
