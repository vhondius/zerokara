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
- `src/content/localize.ts` unit labels (nl): "Pre-Lesson" → "Voorles", "Kanji Lesson" → "Kanjiles", "The Basics" → "De basis", "Workbook" → "Werkboek". "Voorles" isn't a standard Dutch word; alternatives "Introductie" or "Les 0". Flagging.
- `jfz-1.json` pre-lesson A vowel examples (nl): the English sound analogies were replaced with Dutch ones (a = aa in vader, i = ie in zien, u = oe in boek, e = è in bed, o = o in bot). Japanese o sits between Dutch "bot" and "boot"; flagging the analogy choice.
- `jfz-1.json` pre-lesson A fill-blank "vowel in the English word ___ (zoo)" (nl): rewritten as "De Japanse 'u' klinkt als de 'oe' in het Nederlandse woord ___", accepting boek/koe/doe/goed/zoo. It's a different question than the English one; flagging.
- `jfz-1.json` lesson 4 "answer in English: Kore wa eigo de nan desu ka" (nl): kept the instruction to answer in English (the Japanese literally asks for English) and accepts both "It's a panda." and "Het is een panda.". Flagging.
- `jfz-1.json` vocab "nephew" (nl): "neef (zoon van broer of zus)", since Dutch "neef" also means cousin. Flagging the disambiguation.
- `jfz-1.json` vocab "hoshii / want" (nl): glossed "willen (hebben)", so the vocab quiz accepts "willen hebben" and "willen". Flagging.
- `jfz-1.json` lesson 13 "han" (nl): gloss kept as "half (:30)", and the grammar note now warns that yoji han = 4:30 = "half vijf" (Dutch counts toward the next hour). The example sentence reads "om half vijf (4:30)". Please check that the warning reads clearly.
- `jfz-2.json` pre-lesson "'kata' means mold/model. What does 'kataa' (with a doubled consonant) mean?" (nl): the English says "doubled consonant", but kata/kataa differ in vowel length, so the Dutch says "verlengde klinker". The answer "cutter" became stanleymes/afbreekmes/snijmes/cutter. Flagging the source error and the correction.
- `jfz-2.json` lesson 4 note "A memory trick for aru vs. iru" (nl): the English mnemonic is self-contradictory (the "A-I, I-A" pairing doesn't work), so the Dutch keeps only its usable core: "aru is for inanimate, iru is for animate", drilled as fixed pairs. Flagging the rewrite.
- `jfz-2.json` lesson 5 counting-song note (nl): "Twinkle, Twinkle, Little Star" became "Altijd is Kortjakje ziek", the same melody that Dutch learners know.
- `jfz-2.json` lesson 14 matching "netobou suru=stay up all night" (nl): the source contradicts its own vocab list (netobou suru = to oversleep), so the Dutch answer says "zich verslapen". Flagging; the English source should probably be fixed too.

