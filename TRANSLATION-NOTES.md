# Translation uncertainty ledger

Working list, not permanent documentation — entries are deleted once resolved with the user.

Per entry: file/field or i18n key, language, English source, proposed translation, one-line reason it's uncertain.

## Open items

- `src/lib/i18n/settings.ts` key `backupTitle`/`backupExport`/`backupImport` (nl): kept "Backup" as a loanword ("Backup exporteren"/"Backup importeren") rather than translating to "Reservekopie". Common in Dutch tech/software UI register, but a more formal app might prefer the native word. Flagging the register choice.
- `src/lib/i18n/settings.ts` key `deleteConfirmText` (nl): kept "spaced-repetition-planning" with the English technical term embedded, since there's no standard established Dutch term for "spaced repetition" in language-learning contexts. Flagging in case a better native phrasing exists.
- `src/lib/i18n/nav.ts` key `navReference` (nl): chose "Naslag" (short for "naslagwerk") over the more literal "Referentie" for the nav label pointing at the phrase reference page. Terser and fits a nav bar better, but "Referentie" is more immediately recognizable. Flagging the choice.
- `src/lib/i18n/home.ts` key `practiceDesc` (nl): translated "stroke order" as "streekvolgorde". Not fully confident this is the established term in Dutch kanji-learning materials versus "schrijfvolgorde" or leaving it as the English loanword. Flagging for review.
- `src/lib/i18n/vocabulary.ts` keys `directionJpToEn`/`directionEnToJp` (nl): translated "English" to "Engels" in the direction-toggle button label ("日本語 → Engels"), even though the underlying vocab content/grading is still English-only (Dutch vocab content doesn't exist yet). Judgment call that the toggle's button text is UI chrome and should read in Dutch; an alternative view is that script/language names in this kind of toggle should stay as literal labels. Flagging the choice.
- `src/lib/i18n/vocabulary.ts` key `noVocabLearnLink` (nl): translated "Learn" → "Leren" literally. Note: this is unrelated to the translation itself, but the English source text says "Learn" while the actual nav label was renamed to "Course" per the Oct 19 changelog entry — the English copy in this one message appears stale relative to the current nav. Not fixed here (out of scope for a translation pass), just flagging that it exists in both languages now.
- `src/lib/i18n/stroke-trace.ts` key `traceIt` (nl): translated "Trace it" (a UI mode label, as in "Watch strokes" vs "Trace it") as "Natekenen" (literally "to trace/copy-draw"). This is a reasonably natural Dutch word but not a term I've seen standardized in this context — flagging for review.
- `src/lib/i18n/progress.ts` key `masteryMature` (nl): translated the SRS mastery tier "Mature" (Anki-style terminology) as "Volwassen" (literal "adult/mature"). Not confident this is the standard Dutch flashcard-app term versus something like "Volgroeid" or keeping "Mature" as a loanword. Flagging for review.
