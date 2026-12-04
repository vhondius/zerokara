import { Furigana } from "@/components/Furigana";
import type { Section } from "@/content/schema";
import { ReportButton } from "../ReportButton";
import { Prose, SectionShell } from "./shared";
import { useT } from "@/lib/i18n";
import { lessonSections as dict } from "@/lib/i18n/lesson-sections";

type Data = Extract<Section, { type: "cool_tools" }>;

export function CoolTools({ section }: { section: Data }) {
  const t = useT(dict);
  return (
    <SectionShell
      eyebrow={t("eyebrowCoolTools")}
      title={section.title}
      action={
        <ReportButton
          sectionType="cool_tools"
          itemType="cool_tools"
          itemId={section.title ?? "cool_tools"}
          label={section.title ?? t("eyebrowCoolTools")}
          snapshot={{ title: section.title, body: section.data.body }}
        />
      }
    >
      <Prose>
        <Furigana text={section.data.body} />
      </Prose>
    </SectionShell>
  );
}
