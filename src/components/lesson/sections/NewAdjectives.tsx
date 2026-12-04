import type { Section } from "@/content/schema";
import { ReportButton } from "../ReportButton";
import { SectionShell } from "./shared";
import { VocabTable } from "./VocabularyGroups";
import { useT } from "@/lib/i18n";
import { lessonSections as dict } from "@/lib/i18n/lesson-sections";

type Data = Extract<Section, { type: "new_adjectives" }>;

export function NewAdjectives({ section }: { section: Data }) {
  const t = useT(dict);
  return (
    <SectionShell
      eyebrow={t("eyebrowNewAdjectives")}
      title={section.title}
      action={
        <ReportButton
          sectionType="new_adjectives"
          itemType="adjective_list"
          itemId={section.title ?? "new_adjectives"}
          label={section.title ?? t("eyebrowNewAdjectives")}
          snapshot={section.data}
        />
      }
    >
      <VocabTable words={section.data.words} />
    </SectionShell>
  );
}
