import { Furigana } from "@/components/Furigana";
import type { Section } from "@/content/schema";
import { ReportButton } from "../ReportButton";
import { Prose, SectionShell } from "./shared";
import { useT } from "@/lib/i18n";
import { lessonSections as dict } from "@/lib/i18n/lesson-sections";

type Data = Extract<Section, { type: "culture_clip" }>;

export function CultureClip({ section }: { section: Data }) {
  const t = useT(dict);
  return (
    <SectionShell
      eyebrow={t("eyebrowCulture")}
      title={section.title}
      action={
        <ReportButton
          sectionType="culture_clip"
          itemType="culture_clip"
          itemId={section.title ?? "culture_clip"}
          label={section.title ?? t("cultureClipFallbackLabel")}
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
