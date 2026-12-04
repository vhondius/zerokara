import { Link } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";
import { practice as dict } from "@/lib/i18n/practice";

export function PracticeEmptyState({
  script,
  jp,
  note,
}: {
  script: string;
  jp: string;
  note: string;
}) {
  const t = useT(dict);
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Link
        to="/practice"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {t("allPracticeBack")}
      </Link>
      <div className="mt-6 flex items-baseline gap-4">
        <span className="jp text-5xl text-accent">{jp}</span>
        <h1 className="font-display text-4xl text-foreground">{script}</h1>
      </div>

      <div className="mt-10 rounded-xl border border-dashed border-border bg-card/40 p-10 text-center">
        <p className="font-display text-xl text-foreground">{t("phase3Note")}</p>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">{note}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{t("phase3Body")}</p>
      </div>
    </div>
  );
}
