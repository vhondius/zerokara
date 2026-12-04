# Translation uncertainty ledger

Working list, not permanent documentation — entries are deleted once resolved with the user.

Per entry: file/field or i18n key, language, English source, proposed translation, one-line reason it's uncertain.

## Open items

- `src/lib/i18n/settings.ts` key `backupTitle`/`backupExport`/`backupImport` (nl): kept "Backup" as a loanword ("Backup exporteren"/"Backup importeren") rather than translating to "Reservekopie". Common in Dutch tech/software UI register, but a more formal app might prefer the native word. Flagging the register choice.
- `src/lib/i18n/settings.ts` key `deleteConfirmText` (nl): kept "spaced-repetition-planning" with the English technical term embedded, since there's no standard established Dutch term for "spaced repetition" in language-learning contexts. Flagging in case a better native phrasing exists.
- `src/lib/i18n/nav.ts` key `navReference` (nl): chose "Naslag" (short for "naslagwerk") over the more literal "Referentie" for the nav label pointing at the phrase reference page. Terser and fits a nav bar better, but "Referentie" is more immediately recognizable. Flagging the choice.
- `src/lib/i18n/home.ts` key `practiceDesc` (nl): translated "stroke order" as "streekvolgorde". Not fully confident this is the established term in Dutch kanji-learning materials versus "schrijfvolgorde" or leaving it as the English loanword. Flagging for review.
