# Translation uncertainty ledger

Working list, not permanent documentation — entries are deleted once resolved with the user.

Per entry: file/field or i18n key, language, English source, proposed translation, one-line reason it's uncertain.

## Open items

- `src/lib/i18n/settings.ts` key `backupTitle`/`backupExport`/`backupImport` (nl): kept "Backup" as a loanword ("Backup exporteren"/"Backup importeren") rather than translating to "Reservekopie". Common in Dutch tech/software UI register, but a more formal app might prefer the native word. Flagging the register choice.
- `src/lib/i18n/settings.ts` key `deleteConfirmText` (nl): kept "spaced-repetition-planning" with the English technical term embedded, since there's no standard established Dutch term for "spaced repetition" in language-learning contexts. Flagging in case a better native phrasing exists.
- `src/lib/i18n/stroke-trace.ts` key `traceIt` (nl): translated "Trace it" (a UI mode label, as in "Watch strokes" vs "Trace it") as "Natekenen" (literally "to trace/copy-draw"). This is a reasonably natural Dutch word but not a term I've seen standardized in this context — flagging for review.
- `src/lib/i18n/progress.ts` key `masteryMature` (nl): translated the SRS mastery tier "Mature" (Anki-style terminology) as "Volwassen" (literal "adult/mature"). Not confident this is the standard Dutch flashcard-app term versus something like "Volgroeid" or keeping "Mature" as a loanword. Flagging for review.
- `jfz-1.json` vocab "nephew" (nl): "neef (zoon van broer of zus)", since Dutch "neef" also means cousin. Flagging the disambiguation.
- `jfz-1.json` vocab "hoshii / want" (nl): glossed "willen (hebben)", so the vocab quiz accepts "willen hebben" and "willen". Flagging.
- `jfz-2.json` lesson 5 counting-song note (nl): "Twinkle, Twinkle, Little Star" became "Altijd is Kortjakje ziek", the same melody that Dutch learners know.
- `jfz-3.json` kanji 二 example 二階 "second floor" (nl): rendered as "eerste verdieping (tweede bouwlaag)", because Dutch floor numbering starts at the ground floor (begane grond); a literal "tweede verdieping" would be one floor too high.
- `jfz-3.json` lesson 6 school-year note (nl): keeps the comparison with US grades and adds that Dutch secondary-school classes also restart at 1, which is the closer reference point for Dutch learners.
- `jfz-4.json` lesson 4 floors (nl): Japanese counts the ground floor as 1 (いっかい). Sentences now say "begane grond (いっかい, 1e bouwlaag)" and "tweede verdieping (3e bouwlaag, さんがい)", and the floor note explains the offset. The answer to "Sangai ni toire ga arimasu" accepts "tweede verdieping" and "derde bouwlaag". The multiple-choice options say "bouwlaag" so that the numbers still match the Japanese.
- `jfz-5.json` kanji culture 朝飯前 (nl): "a piece of cake" became the Dutch idiom "een fluitje van een cent".
