import { useEffect, useState } from "react";
import { toast } from "sonner";
import { TEXT_SIZES, useTheme } from "./ThemeProvider";
import { notificationsSupported, requestNotificationPermission } from "@/lib/notifications";
import { resetAll } from "@/lib/progress-store";
import { clearFaultLog, downloadFaultLog, getFaultLog, subscribeFaultLog } from "@/lib/fault-log";
import { getAppVersion } from "@/lib/app-version";
import { exportBackup, importBackup } from "@/lib/backup";
import { CHANGELOG } from "@/lib/changelog";
import { LANGUAGES } from "@/lib/languages";
import { useT } from "@/lib/i18n";
import { settings as dict } from "@/lib/i18n/settings";

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-3 last:border-b-0">
      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-block h-5 w-9 rounded-full transition-colors ${
        checked ? "bg-accent" : "bg-muted border border-border"
      }`}
    >
      <span
        aria-hidden
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-background transition-all ${
          checked ? "left-4.5" : "left-0.5"
        }`}
      />
    </button>
  );
}

function SegButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-md px-3 py-1 text-xs transition-colors ${
        active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Stepper({
  value,
  min,
  max,
  step,
  label,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  label: string;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  // What's being typed: clearing the box on the way to a new number must not save 0.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        aria-label={`Decrease ${label.toLowerCase()}`}
        onClick={() => onChange(clamp(value - step))}
        disabled={value <= min}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-sm text-foreground hover:bg-muted disabled:opacity-50"
      >
        −
      </button>
      <input
        type="number"
        min={min}
        max={max}
        inputMode="numeric"
        value={draft ?? value}
        aria-label={label}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = e.target.valueAsNumber;
          if (Number.isFinite(n)) onChange(clamp(n));
        }}
        onBlur={() => setDraft(null)}
        className="no-spin w-16 rounded-md border border-input bg-background px-2 py-1 text-center text-sm text-foreground"
      />
      <button
        type="button"
        aria-label={`Increase ${label.toLowerCase()}`}
        onClick={() => onChange(clamp(value + step))}
        disabled={value >= max}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-sm text-foreground hover:bg-muted disabled:opacity-50"
      >
        +
      </button>
    </div>
  );
}

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const {
    dark,
    color,
    textSize,
    notifications,
    notifyEveryDays,
    notifyTime,
    setDark,
    setColor,
    setTextSize,
    setNotifications,
    setNotifyEveryDays,
    setNotifyTime,
    study,
    setStudy,
    reportButtons,
    setReportButtons,
    furigana,
    setFurigana,
    language,
    setLanguage,
  } = useTheme();
  const t = useT(dict);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [faultCount, setFaultCount] = useState(0);
  const [confirmClearFaults, setConfirmClearFaults] = useState(false);
  const [appVersion, setAppVersion] = useState<string | null>(null);
  const [showChangelog, setShowChangelog] = useState(false);

  useEffect(() => {
    void getAppVersion().then(setAppVersion);
  }, []);

  useEffect(() => {
    const sync = () => setFaultCount(getFaultLog().length);
    sync();
    return subscribeFaultLog(sync);
  }, []);

  const onToggleNotifications = async (v: boolean) => {
    if (!v) {
      setNotifications(false);
      setPermissionDenied(false);
      return;
    }
    // Wait for the permission result before flipping the switch: syncing the
    // native reminder is driven by `notifications` changing, so flipping it on
    // before permission is actually granted schedules against a not-yet-granted
    // permission and nothing re-triggers the sync once the grant lands.
    //
    // A visible "requesting…" toast turns two otherwise indistinguishable
    // failures into distinct, diagnosable ones: if this toast never appears,
    // the tap itself isn't reaching this handler; if it appears but nothing
    // follows, `requestNotificationPermission` (which times out and labels
    // each native call individually) resolved neither way — a hung native
    // callback, not a thrown error.
    toast(t("remindersRequesting"));
    try {
      const ok = await requestNotificationPermission();
      setNotifications(ok);
      setPermissionDenied(!ok);
    } catch (err) {
      setNotifications(false);
      setPermissionDenied(true);
      toast.error(
        t("remindersPermissionError", {
          message: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t("dialogLabel")}
      onClick={onClose}
    >
      <div
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-lg border border-border bg-card p-5 shadow-held"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-lg text-foreground">{t("title")}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <Row label={t("languageLabel")} hint={t("languageHint")}>
          <div className="inline-flex items-center gap-1 rounded-md border border-border p-0.5">
            {LANGUAGES.map((l) => (
              <SegButton key={l.code} active={language === l.code} onClick={() => setLanguage(l.code)}>
                {l.label}
              </SegButton>
            ))}
          </div>
        </Row>

        <Row label={t("darkModeLabel")} hint={t("darkModeHint")}>
          <Toggle checked={dark} onChange={setDark} label={t("darkModeToggle")} />
        </Row>

        <Row label={t("colorModeLabel")} hint={t("colorModeHint")}>
          <Toggle checked={color} onChange={setColor} label={t("colorModeToggle")} />
        </Row>

        <Row label={t("textSizeLabel")}>
          <div className="inline-flex items-center gap-1 rounded-md border border-border p-0.5">
            {TEXT_SIZES.map((s) => (
              <SegButton key={s} active={textSize === s} onClick={() => setTextSize(s)}>
                {s === "normal" ? "A" : s === "large" ? "A+" : s === "larger" ? "A++" : "A+++"}
              </SegButton>
            ))}
          </div>
        </Row>

        <Row label={t("furiganaLabel")} hint={t("furiganaHint")}>
          <Toggle checked={furigana} onChange={setFurigana} label={t("furiganaToggle")} />
        </Row>

        <Row
          label={t("remindersLabel")}
          hint={
            !notificationsSupported()
              ? t("remindersUnsupported")
              : permissionDenied
                ? t("remindersDenied")
                : t("remindersHint")
          }
        >
          <Toggle
            checked={notifications}
            onChange={(v) => void onToggleNotifications(v)}
            label={t("remindersToggle")}
          />
        </Row>

        <Row label={t("frequencyLabel")} hint={t("frequencyHint", { n: notifyEveryDays })}>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              aria-label={t("frequencyDecrease")}
              onClick={() => setNotifyEveryDays(Math.max(1, notifyEveryDays - 1))}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-sm text-foreground hover:bg-muted disabled:opacity-50"
              disabled={notifyEveryDays <= 1}
            >
              −
            </button>
            <input
              type="number"
              min={1}
              max={30}
              step={1}
              inputMode="numeric"
              pattern="[0-9]*"
              value={notifyEveryDays}
              aria-label={t("frequencyAria")}
              onChange={(e) => setNotifyEveryDays(Number(e.target.value) || 1)}
              className="no-spin w-14 rounded-md border border-input bg-background px-2 py-1 text-center text-sm text-foreground"
            />
            <button
              type="button"
              aria-label={t("frequencyIncrease")}
              onClick={() => setNotifyEveryDays(Math.min(30, notifyEveryDays + 1))}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-sm text-foreground hover:bg-muted disabled:opacity-50"
              disabled={notifyEveryDays >= 30}
            >
              +
            </button>
          </div>
        </Row>

        <Row label={t("timeLabel")} hint={t("timeHint")}>
          <input
            type="time"
            value={notifyTime}
            step={300}
            aria-label={t("timeAria")}
            onChange={(e) => setNotifyTime(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground"
          />
        </Row>

        <div className="mt-4 text-xs font-medium uppercase tracking-widest text-accent">
          {t("studySectionTitle")}
        </div>

        <Row
          label={t("planLabel")}
          hint={study.pattern === "alternate" ? t("planHintAlternate") : t("planHintBoth")}
        >
          <div className="inline-flex items-center gap-1 rounded-md border border-border p-0.5">
            <SegButton
              active={study.pattern === "alternate"}
              onClick={() => setStudy({ pattern: "alternate" })}
            >
              {t("planAlternate")}
            </SegButton>
            <SegButton
              active={study.pattern === "both"}
              onClick={() => setStudy({ pattern: "both" })}
            >
              {t("planBothDaily")}
            </SegButton>
          </div>
        </Row>

        <Row label={t("newPerDayLabel")} hint={t("newPerDayHint")}>
          <Stepper
            value={study.newPerDay}
            min={0}
            max={200}
            step={5}
            label={t("newPerDayLabel")}
            onChange={(v) => setStudy({ newPerDay: v })}
          />
        </Row>

        <Row label={t("reviewsPerDayLabel")} hint={t("reviewsPerDayHint")}>
          <Stepper
            value={study.reviewsPerDay}
            min={10}
            max={1000}
            step={10}
            label={t("reviewsPerDayLabel")}
            onChange={(v) => setStudy({ reviewsPerDay: v })}
          />
        </Row>

        <Row label={t("sessionSizeLabel")} hint={t("sessionSizeHint")}>
          <Stepper
            value={study.sessionSize}
            min={5}
            max={200}
            step={5}
            label={t("sessionSizeLabel")}
            onChange={(v) => setStudy({ sessionSize: v })}
          />
        </Row>

        <Row label={t("requeueLabel")} hint={t("requeueHint")}>
          <Toggle
            checked={study.requeueAgain}
            onChange={(v) => setStudy({ requeueAgain: v })}
            label={t("requeueToggle")}
          />
        </Row>

        <Row label={t("mixedDirectionLabel")} hint={t("mixedDirectionHint")}>
          <Toggle
            checked={study.mixedDirection}
            onChange={(v) => setStudy({ mixedDirection: v })}
            label={t("mixedDirectionToggle")}
          />
        </Row>

        <div className="mt-4 rounded-md border border-border p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-medium text-foreground">{t("faultLogTitle")}</div>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {t("faultLogCount", { n: faultCount })}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{t("faultLogDesc")}</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-sm text-foreground">{t("reportButtonsLabel")}</span>
            <Toggle
              checked={reportButtons}
              onChange={setReportButtons}
              label={t("reportButtonsToggle")}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{t("reportButtonsDesc")}</p>
          {confirmClearFaults ? (
            <div className="mt-3">
              <p className="text-xs text-muted-foreground">
                {t("faultLogConfirmClear", { n: faultCount })}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearFaultLog();
                    setConfirmClearFaults(false);
                  }}
                  className="rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground"
                >
                  {t("faultLogYesClear")}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearFaults(false)}
                  className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground"
                >
                  {t("cancel")}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadFaultLog(t("faultLogSaveTitle"))}
                disabled={faultCount === 0}
                className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground disabled:opacity-50"
              >
                {t("faultLogDownload")}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearFaults(true)}
                disabled={faultCount === 0}
                className="rounded-md border border-destructive/60 px-3 py-1.5 text-xs font-medium text-destructive disabled:opacity-50"
              >
                {t("faultLogClear")}
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 rounded-md border border-border p-3">
          <div className="text-sm font-medium text-foreground">{t("backupTitle")}</div>
          <p className="mt-1 text-xs text-muted-foreground">{t("backupDesc")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportBackup(t("backupSaveTitle"))}
              className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground"
            >
              {t("backupExport")}
            </button>
            <label className="cursor-pointer rounded-md border border-border px-3 py-1.5 text-xs text-foreground">
              {t("backupImport")}
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  if (!window.confirm(t("backupConfirmReplace"))) return;
                  try {
                    await importBackup(file);
                    window.location.reload();
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : t("backupReadError"));
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="mt-4 rounded-md border border-destructive/40 bg-destructive/5 p-3">
          <div className="text-sm font-medium text-foreground">{t("deleteTitle")}</div>
          {deleted ? (
            <p className="mt-1 text-xs text-muted-foreground">{t("deleteDone")}</p>
          ) : confirmDelete ? (
            <>
              <p className="mt-1 text-xs text-muted-foreground">{t("deleteConfirmText")}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAll();
                    setDeleted(true);
                    setConfirmDelete(false);
                  }}
                  className="rounded-md bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground"
                >
                  {t("deleteYes")}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground"
                >
                  {t("cancel")}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-1 text-xs text-muted-foreground">{t("deleteDesc")}</p>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="mt-3 rounded-md border border-destructive/60 px-3 py-1.5 text-xs font-medium text-destructive"
              >
                {t("deleteButton")}
              </button>
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>{t("versionLabel", { version: appVersion ?? "…" })}</span>
          <button
            type="button"
            onClick={() => setShowChangelog((v) => !v)}
            className="rounded-md border border-border px-2 py-1 text-foreground hover:bg-muted"
          >
            {showChangelog ? t("hideWhatsNew") : t("seeWhatsNew")}
          </button>
        </div>
        {showChangelog ? (
          <div className="mt-2 space-y-3 rounded-md border border-border bg-muted/40 p-3">
            {CHANGELOG.map((entry) => (
              <div key={entry.id}>
                <p className="text-xs text-muted-foreground">{entry.date}</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-foreground">
                  {entry.notes.map((note, i) => (
                    <li key={i}>{note}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
