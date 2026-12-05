# Dutch-medium language pack for Zerokara (built for multi-language extensibility)

## Context
The user wants a full Dutch version of Zerokara: not just translated UI chrome, but lesson content translated to Dutch and exercise grading that natively accepts Dutch answers (e.g. typing "half drie" for a time exercise). Packaging: **one APK**, Dutch is an in-app Settings toggle, not a separate app build.

**Explicit requirement:** the structure must make adding a *future* language pack (French, German, ...) cheap — done by the dev team, not end users. Every piece below is designed so "add language X" means "add one registry entry + fill in data," not "hunt down every `en`/`nl` literal across the codebase."

This is a large, multi-session effort (~55,000 words of content, ~90 UI-chrome files, a new grading module per language). The plan is phased so each phase ships something independently testable. **Flag any genuinely uncertain translation to the user rather than guessing** — see Phase 5's ledger.

Facts below were re-verified directly against current file contents (`ThemeProvider.tsx`, `grading.ts`, `__root.tsx`) before writing this plan, on top of two research passes + one design pass earlier this session.

## Cross-cutting architecture: one language registry, everything else derives from it

**New file: `src/lib/languages.ts`** — the single source of truth every other layer imports from (UI chrome, content schema, grading). Nothing else re-declares a language union locally.

```ts
export type LanguageCode = "en" | "nl"; // adding a language: extend this union, here only
export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "nl", label: "Nederlands" },
];
export const DEFAULT_LANGUAGE: LanguageCode = "en";
```

**Design tradeoff, stated explicitly:** `LanguageCode` stays a closed TS union rather than an open `string`. Since language packs are added by the dev team (not user-supplied), a closed union registered in exactly one place gets TypeScript to flag every place a new language needs attention — a dictionary `satisfies Record<LanguageCode, Dict>` fails to compile if a new code is added without a matching entry; same for a normalizer registry. A fully dynamic/open string would let a language "exist" without the compiler ever telling you where its translations are still missing. One edit (this file) plus compiler-driven discovery of every other required edit is the right shape for "easy to add, hard to add *incompletely* unnoticed."

This registry drives four things, each described in its own phase below, but all following the same shape — **a lookup keyed by `LanguageCode`, with an explicit English fallback when an entry is missing** (so a new, partially-filled-in language degrades to English per-string/per-field rather than rendering blank or crashing):
1. UI chrome dictionaries (Phase 1)
2. Grading normalizers (Phase 2)
3. Content translation maps (Phase 4)
4. The Settings language picker's rendered options (Phase 1) — maps over `LANGUAGES`, so a new entry just appears, no `SettingsDialog.tsx` layout change needed.

## Other architecture decisions
1. **`language: LanguageCode` lives flat in `ThemeState`** (`src/components/theme/ThemeProvider.tsx`), not nested — consistent with `dark`/`textSize`, both needing pre-paint bootstrap handling, unlike the nested `StudySettings` cluster.
2. **Hand-rolled `t()`/`plural()` for UI chrome, not a library.** `package.json` has zero i18n deps and a generally minimal dependency list. ~30-40 lines covers "N languages, simple singular/plural rule, no locale routing."
3. **Multi-branch conditional sentences translate at the branch level**, not as one templated string with a boolean spliced in — sentence structure diverges across languages; a single interpolated template breaks under translation.
4. **Content translation is a generic map, not named per-language fields.** Every translatable field gets one sibling: `translations?: Partial<Record<LanguageCode, string>>` (e.g. `english: z.string(), translations: z.record(z.string(), z.string()).optional()`), not `dutch?: string` + later `french?: string` + ... . Adding a language to *existing already-partially-translated* content is then "fill in `translations.fr` on each field," not a schema migration. Avoids duplicating ~10k lines of non-translatable structural JSON per book per language (ruled out a parallel `jfz-1.nl.json` file approach for the same reason).
5. **Grading moves from content-sniffing to an explicit `lang` parameter, dispatched through a normalizer registry.** Today `gradeAnswer()` (confirmed: `src/lib/grading.ts:456`, `opts: { blanks?: boolean; allowCasual?: boolean }`) picks English vs. Japanese normalization by sniffing the reference string (`looksJapanese()`, line 313) — works for Japanese/English (distinct scripts) but not reliably across English/Dutch/future-languages (shared alphabet, loanwords). Add `lang?: LanguageCode` to `opts`, default `"en"`, and dispatch via `NORMALIZERS[lang] ?? englishNorm` (a `Partial<Record<LanguageCode, Normalizer>>` map in a new `src/lib/grading-normalizers.ts`) rather than an if/else chain that grows with every language. Adding French grading later = write `frenchNorm()` + one registry line.
6. **Dutch time-phrase handling is the one genuine correctness trap** for this specific language: Dutch "half drie" = 2:30 (half *toward* three) — reverse of English "half past three" = 3:30. `normalizeTimesNl()` must be written from the Dutch convention directly, never derived from the English table by substitution, with an explicit test proving "half drie" → 2:30. (Each future language will have its own such traps — this is why normalizers are per-language modules, not a shared parameterized template.)
7. **NL/BE regional spelling table (British/American equivalent): out of scope for v1.** Flagged, not built.
8. **English-anchored identity keys never switch language.** `vocab-index.ts`'s `vocabId()` and the corpus-wide synonym-grouping key in `vocabAnswers()` use the English gloss as a stable cross-word identity, not a display string — must stay anchored to English regardless of active language, or synonym grouping silently breaks for every language. Comment this explicitly in code.

## Phase 0 — Language registry + `language` setting plumbing (no visible text yet)
**Files:** `src/lib/languages.ts` (new, per above), `src/components/theme/ThemeProvider.tsx`, `src/routes/__root.tsx` (confirmed: `<html lang="en" suppressHydrationWarning>` is line 114).
- `ThemeProvider.tsx` imports `LanguageCode`/`LANGUAGES`/`DEFAULT_LANGUAGE` from `languages.ts` — does not redeclare the union.
- Add `language: LanguageCode` to `ThemeState` (line 17), default `DEFAULT_LANGUAGE` in `defaults` (line 87).
- Sanitizer branch in `read()` (line 115+): validate against `LANGUAGES.map(l => l.code)`, fallback `DEFAULT_LANGUAGE`.
- `setLanguage` callback (mirrors `setTextSize`, line 182), wired into the `value` memo (line 217) and `ThemeContextValue` (line 73).
- Extend `themeBootstrapScript` (line 148-150, the literal pre-hydration `<script>` string) to also read `p.language` and set `document.documentElement.lang` synchronously, before paint.
- `src/lib/notifications.ts`: deferred entirely to Phase 1 — adding a `getStoredLanguage()` helper with no caller yet would be dead code; it ships together with real Dutch reminder text instead.

**Verify:** manually flip `zerokara.theme.v1` in devtools, reload with cache disabled, confirm `document.documentElement.lang` is correct pre-paint, no flash. No automated test yet — nothing branches on the value.

## Phase 1 — UI chrome i18n infra + first visible batch
**New files:** `src/lib/i18n/index.ts` — `t(lang, key, vars?)`, `plural(n, singular, plural)`, a `useT()` hook bound to `useTheme().language`. Lookup falls back to English when a key is missing for the active language (important once a 3rd language is added incrementally). Plus one dictionary file per feature area under `src/lib/i18n/` (`nav.ts`, `settings.ts`, `review.ts`, `home.ts`, ...), each typed `Record<LanguageCode, Dict>` (or `satisfies` that shape) so the compiler flags any feature-area dictionary missing an entry when a new language is registered.

**Settings UI language picker:** renders by mapping over `LANGUAGES` (not two hardcoded `SegButton`s) — a new registry entry appears automatically.

**Batch 1 (ships a real, visible milestone):**
- `src/components/theme/SettingsDialog.tsx` — translate its own strings AND add the language picker, wired to `setLanguage`.
- `src/routes/__root.tsx` — nav labels, `SITE_NAME`/`SITE_DESC`, 404/error pages.
- `src/lib/notifications.ts` — add `getStoredLanguage()` (reads `localStorage` directly, same pattern as the bootstrap script, since this code runs outside React) together with real Dutch reminder text.

**Remaining ~35 files (Phase 6, later):** sweep by directory — `src/routes/` rest → `src/components/theme/` rest → `home/` → `practice/` (incl. `ReviewFlashcards.tsx`'s hand-rolled pluralization and `TodayCard.tsx`'s nested-ternary sentences — convert to branch-level keys, not templated booleans) → `lesson/` → `reference|progress` → `hooks|lib` misc.
**Leftover check:** grep heuristic per converted file (capitalized multi-word string literals) + a tracked checklist (reuse the Phase 5 ledger file).

**Verify:** small `src/lib/i18n.test.ts` for `t()`/`plural()` (mirrors `grading.test.ts`'s plain-function style) including an English-fallback case. Manual: toggle language, walk Settings + nav + a notification preview, confirm Dutch renders, grep leftover-check clean.

## Phase 2 — Grading normalizer registry + Dutch normalizer (independent of content; can run parallel to Phase 1) — DONE
**Deviation from the original plan, noted explicitly:** the `NORMALIZERS` registry lives directly in `src/lib/grading.ts` (next to `englishNorm`), not in a separate `grading-normalizers.ts`. A standalone registry file would need to import `englishNorm` from `grading.ts` while `grading.ts` imports the registry back — a circular import. Keeping the registry where `englishNorm` already lives avoids that with no behavior difference; still a registry (not an if/else chain), still satisfies "add a language = one new line."

**Files:**
- `src/lib/grading-nl.ts` — Dutch compound number-word table (handles "eenentwintig" = 21 as one word, with the diaeresis rule for units ending in a vowel — "twee"/"drie" — per standard Dutch orthography), a minimal elision table (`'t`→`het`, `'n`→`een`), and `normalizeTimesNl()` built from the Dutch half-hour convention directly (`half drie` = 2:30). `dutchNorm()` mirrors `englishNorm()`'s pipeline shape (NFKC → lowercase → elisions → numbers → time → punctuation).
- `src/lib/grading.ts` — `NORMALIZERS: Partial<Record<LanguageCode, (s: string) => string>> = { en: englishNorm, nl: dutchNorm }` added next to `englishNorm`. `gradeAnswer()`'s `opts` gained `lang?: LanguageCode`, dispatching via `NORMALIZERS[opts.lang ?? DEFAULT_LANGUAGE] ?? englishNorm` when `!looksJapanese(r)`. `isCorrect()`/`isLenientlyCorrect()` gained an optional trailing `lang` param, threaded into `gradeAnswer()` — not yet called with a real value anywhere (that's Phase 7, once Dutch content exists). Did **not** build a Dutch-direction (`d-to-j`) branch in `isTestable()` — no such exercise content exists yet.

**Verified:** `src/lib/grading-nl.test.ts` (16 tests) proves `"half drie"` → 2:30, not 3:30; Dutch compound numbers; elisions; and one end-to-end `isLenientlyCorrect(..., "nl")` wiring check. Full suite (102 tests) + typecheck green.

**Verify:** `src/lib/grading-nl.test.ts` (mirrors `grading.test.ts`), with explicit cases proving `"half drie"` → `2:30` (not 3:30). Full `npx vitest run` must stay green (default `"en"` preserves existing behavior at all 3 current call sites).

## Phase 3 — `vocab-index.ts` / `kana-index.ts` decoupling — DONE
**Changes:** `src/lib/vocab-index.ts` — add `glossFor(word, lang)`: `lang === "en" ? word.english : (word.translations?.[lang] ?? word.english)` (falls back to English if that language's gloss isn't filled in yet — critical mid-rollout). Thread an optional `lang: LanguageCode` param through `vocabAnswers()`, default `"en"`. **Comment-annotate `vocabId()` and the `byGloss` grouping key as English-anchored, never localized** (architecture decision #8). Per-language gloss-splitting/pluralization helpers (Dutch's `glossAlternativesNl`/`countedNl`, and whatever a future language needs) are deferred to that language's content phase — don't build them before real content exists to test against.
`src/lib/kana-index.ts` — `entryAnswer()` (currently `entry.romaji ?? entry.meaning ?? ""`) gets the same `lang`-aware fallback for the `meaning` branch once `KanjiEntrySchema` gains a `translations` map (Phase 4).
`src/content/schema.ts` — add the vocab/kana-relevant `translations` fields now, so this phase compiles against them (full field list in Phase 4).

**Verified:** `vocab-index.test.ts` and new `kana-index.test.ts` stay green with no `lang` arg (default preserves current behavior); added cases passing `"nl"` against real (English-only) content proving the fallback-to-English path, since no real Dutch data exists yet.

## Phase 4 — Content schema + resolver (no translated prose yet) — DONE
**Deviation from the original plan, noted explicitly:** used **per-field** sibling maps (`<field>Translations`, e.g. `english` + `englishTranslations`) rather than one generic `translations` object per content node. Several nodes have *two* translatable fields (`VocabWordSchema.english`+`.notes`, `GrammarPointSchema.title`+`.explanation`, the shared note objects' `title`+`.body`) — a single `translations` map per node would collide between them. Each sibling is still `Partial<Record<LanguageCode, T>>`-shaped (via `z.record(z.string(), ...)`), so the "add a language = populate more map keys, no schema change" property is unchanged.

**Changes:** `src/content/schema.ts` — added `<field>Translations` next to every translatable field: `ExampleSchema.english`, `VocabWordSchema.english`/`.notes`, `KanaCharacterSchema.meaning`, `KanjiEntrySchema.meaning`, `GrammarPointSchema.title`/`.explanation`, `VerbConjugationFormSchema.english`, `VerbTableSchema.english`, `ReadingQuestionSchema.prompt`/`.answer`, `MiniConversationLineSchema.english`, `ExerciseSchema.prompt`/`.answer`/`.hint`/`.parts[].label`/`.answer`, section `title`s (via the shared `base()` helper), the shared `noteSchema`'s `title`/`.body` (used by `speaking_naturally`/`word_usage`/`special_usage`/`writing_points`), `culture_clip`/`cool_tools`/`word_usage`/`special_usage`'s `body`, `vocabulary_groups.groups[].theme`, `BookSchema.title`. Answer-shaped fields (`string | string[] | null`) got a matching union-typed translations map. **Excluded `UnitSchema.label`** (formulaic "Lesson 1" — handled via a UI-chrome template, not content) and **`sentence_building.prompts`** (romaji Japanese word-scramble pieces, not prose).

**New file:** `src/content/localize.ts` — `pick<T>(base: T, translations: Partial<Record<LanguageCode, T>> | undefined, lang: LanguageCode): T` (generalized over `T`, not just `string`, so it also handles the union-typed answer fields).

**Verified:** `node scripts/check-content.mjs` passes against all 5 real books unchanged (every new field is optional — purely additive). Full `npx vitest run` green (109 tests). New `src/content/localize.test.ts`.

## Phase 5 — Translation workflow + uncertainty ledger
**New file:** `TRANSLATION-NOTES.md` (repo root) — a working ledger, not permanent documentation. Per flagged item: file/field or i18n key, English source, proposed translation, language, one-line reason it's uncertain. Reviewed with the user in batches, entries deleted once resolved — process state, not shipped data (doesn't become a schema field).

**Batching order:**
1. UI chrome (Phase 1 + 6) — smallest, fastest, most visible.
2. Grading normalizer registry + Dutch normalizer (Phase 2) — parallel or right after; independently testable.
3. Content, book-by-book, **Book 1 first** despite Book 2 being slightly smaller by raw line count (9,646 vs 8,332 lines) — Book 1 is what every user hits first and is the only book exercising the full pipeline (UI + content + grading) start-to-finish. Then Books 2 → 5 in course order.
4. Within each book: pre-lesson/intro sections first → grammar explanations + section titles → vocab glosses → exercise prompts/answers/hints last.

## Phase 6 — UI chrome: remaining ~35 files — DONE
Completed across many batches, each committed/pushed separately: home page + TodayCard, practice route pages + PracticeEmptyState, Review deck, Hiragana/Katakana/Kanji practice shells, flashcard deck + vocabulary practice, KanaQuiz, StrokeTrace, Course overview + book-locked dialog, unit page, book test flow, the full LessonActivities exercise engine (biggest single file in the app), LessonViewer, every lesson section renderer (Grammar/CultureClip/CoolTools/SpeakingNaturally/WordUsage/SpecialUsage/NewAdjectives/WritingPoints/VocabularyGroups/SentenceBuilding/KanaIntro), ReportButton, the Progress page, the phrase-reference page, and both update dialogs.

A final repo-wide grep across all of `src/components`, `src/routes`, `src/hooks` turned up only already-flagged, deliberately deferred items: the SEO `<head>` metadata (static at route-config time, not reactive to runtime language — same rationale as `__root.tsx`'s `SITE_NAME`/`SITE_DESC`) and two developer-facing `console.error`-bound strings in `StrokeTrace.tsx`. No further UI-chrome work remains outside new features.

**Deviation worth noting:** several grading call sites (`isCorrect`/`isLenientlyCorrect`/`gradeAnswer` in `LessonActivities.tsx`, `VocabularyPractice.tsx`, `KanaQuiz.tsx`) were wired to the active `language` ahead of schedule — originally slated for Phase 7 once real Dutch content exists. Zero-risk since the default stays `"en"`, and these files were already being touched for every other call site's translation anyway.

**Verify:** grep leftover-check (done, clean) + manual toggle-and-walk once the dev server/browser extension is available (not yet done this session — see note to user).

## Phase 7 — Book 1 Dutch content + end-to-end grading wiring (first full vertical slice) — DONE except manual walkthrough + release
**Status (05-12-2026):** all 1,632 non-Japanese translatable Book 1 strings have `nl` translations (the other ~300 are romaji/kana answers, bare numbers or Japanese options, which stay as-is). Deviations from the bullets below, noted explicitly:
- **Display wiring is one generic deep resolver, not `pick()` at every render site.** `src/content/localize.ts` `localize(node, lang)` swaps every `<field>` for `<field>Translations[lang]` (and unit labels by prefix: Les/Voorles/Kanjiles), `localizeBook()` caches it per book+language. The unit page, book test, course overview, progress page and unit-done banner read the localized book; practice/review screens render `localize(entry, lang)` display copies while SRS ids (`vocabId`, kana char) stay on the raw English-keyed entry. Vocab/kana practice entries now carry `themeTranslations`/`unitTitleTranslations`/`bookTitleTranslations` so the same resolver covers them.
- **Schema gained `ExerciseSchema.optionsTranslations`** — multiple-choice options were missing from Phase 4's list; a translated answer with untranslated options could never be picked. The merge script checks every localized MC answer is among its localized options.
- **Grading fix:** `looksJapanese()`'s romaji markers (`de`, `o`, `da`, ...) are ordinary Dutch words, so any Dutch reference containing "de" skipped the Dutch normalizer. Outside English only kana/kanji now rule a reference out of language normalization.
- **No `glossAlternativesNl`:** the existing `glossAlternatives()` (split on `;,/`, optional `(en)` plural) already fits Dutch glosses written in the same format, so `vocabAnswers()` reuses it. `countedNl` skipped: counter glosses are bare numbers and the counted nouns come from the English theme text.
- **No completeness check in `check-content.mjs`:** instead `grading-nl.test.ts` grades every translated Book 1 `translate` answer against itself in Dutch (caught the `de` bug), and `scripts/i18n/extract.py` + `merge.py` (the reusable workflow for Books 2-5) report coverage at merge time.
- Translated answers often list extra natural Dutch alternatives (je/u, hou van/vind leuk) where the English had one; grading for Dutch is therefore somewhat more lenient than for English.

**Still open:** manual Dutch walkthrough of Book 1 in the app (incl. typing "half vijf"-style answers), then the release chain.

- Fill `translations.nl` fields in `src/content/books/jfz-1.json` per Phase 4's schema and Phase 5's batching order; flag uncertain translations to the ledger.
- Reword the ~145-across-all-books exercises whose `prompt` names "English" explicitly (e.g. `"Translate into English."`) for Book 1's share — per-exercise judgment call; ledger anything uncertain.
- Wire `lang` end-to-end: `src/components/lesson/sections/LessonActivities.tsx` and `src/components/practice/VocabularyPractice.tsx` (the only 2 production call sites into grading) pass `useTheme().language` into `gradeAnswer()`/`isCorrect()`/`isLenientlyCorrect()` and into `pick()`/`glossFor()` for display text.
- Build `glossAlternativesNl`/`countedNl` now that real Dutch vocab glosses exist (deferred from Phase 3).
- Decide whether `scripts/check-content.mjs` needs a translation-completeness check now that real data exists (e.g. "`translations.nl`, if the book claims Dutch support, isn't empty"; explicitly skip `sentence_building.prompts`).

**Verify:** extend `vocab-index.test.ts`/`grading-nl.test.ts` with real Book 1 data. New completeness check confirming every translatable Book 1 field has `translations.nl` or is intentionally excluded. Manual: switch to Dutch, go through Book 1 start to finish, type Dutch time-phrase answers (e.g. "half drie") and confirm correct grading. Release chain (changelog/README/APK/GitHub release per this repo's standing convention) once confirmed working.

## Phase 8 — Books 2-5 — DONE
**Status:** Book 2 done 05-12-2026 (1,312 of 1,499 strings; the rest are Japanese). Book 3 done 05-12-2026 (2,135 of 2,319 strings). Book 4 done 05-12-2026 (2,018 of 2,171 strings). Book 5 done 05-12-2026 (1,770 of 2,138 strings); Phase 8 complete. `grading-nl.test.ts` runs the self-grading check over every book listed in its `describe.each`; add each new book there. After merging, run `node scripts/furigana.mjs`, because check-content requires furigana for any translated string that contains kanji.

Repeat Phase 7's content-only portion (schema/plumbing already exists) for each remaining book in course order, one per session/phase, each with its own ledger checkpoint and completeness check. No new architecture.

## Phase 9 — Final polish / cross-cutting QA — DONE
**Status:** Repo-wide grep leftover check done 05-12-2026. Fixed: the casual-speech grading note, the backup and fault-log save-dialog titles, and the storage-full toast now go through `t()`; the Dutch dialogue-translation instruction and placeholder now say Nederlands instead of Engels. Deliberately still English: SEO metadata, the Credits/license block, the sr-only "Close" (no screen-reader work), and the server error page and changelog (both flagged in the ledger). `check-content.mjs` is clean across all 5 books. On 05-12-2026 the user accepted the error page and changelog staying English. On 05-12-2026 the user's notes in the ledger were applied and the source errors fixed (English and Dutch), including a grader fix: Book 3 kanji reading answers like "ningen — human" now also accept the bare reading. The last 11 ledger items were accepted as proposed, so the ledger is at zero. The user did the click-through on 05-12-2026 and confirmed it works; released as Zerokara 1.1.0.

Full click-through in both languages of every screen including native notification text on a real device/emulator; final grep leftover-check across all of `src/`; `check-content.mjs` clean across all 5 books; ledger settled to zero open items.

## Adding a third language later (worked example, to confirm the structure holds)
1. `src/lib/languages.ts`: add `{ code: "fr", label: "Français" }` to `LANGUAGES`, extend the `LanguageCode` union.
2. TypeScript now flags every `Record<LanguageCode, ...>`-typed dictionary in `src/lib/i18n/*` and every `satisfies`-checked normalizer registry as missing a `"fr"` entry — fix each compile error, which *is* the punch list of work, not a thing to rediscover by grepping.
3. Settings language picker shows "Français" automatically (renders from `LANGUAGES`).
4. Write `frenchNorm()` in a new `grading-fr.ts`, register it in `NORMALIZERS`.
5. Fill `translations.fr` across content fields, book by book — no schema change needed, `translations` is already a generic map.
6. `pick()`/`glossFor()`/`t()` already fall back to English for any field/key not yet translated, so French can ship incrementally, same as Dutch.

## Continuity across devices: long-lived branch on origin
GitHub doesn't support a private fork of a public repo, and the user opted to skip a separate private mirror repo. Instead:
- Work happens on a dedicated branch, `dutch-language-pack`, pushed to `origin` (the existing public `vhondius/zerokara` repo) after each completed, verified phase — so `git log`/diff on that branch is the resumable record of progress, and another device just needs `git fetch origin && git checkout dutch-language-pack` to continue.
- This plan file itself is committed to that branch as `DUTCH-PLAN.md` at repo root, so the plan travels with the code, not just in this session's local `~/.claude/plans/` file which doesn't sync across devices.
- **Known tradeoff, accepted by the user:** work-in-progress (partial translations, WIP code) is publicly visible on GitHub while the branch is unmerged. Acceptable since this isn't sensitive content.
- This branch is a **staging area, not a release channel** — the existing release-on-commit requirement (build+changelog+README+GitHub release) applies only when work is merged into `main` for an actual public release, not on every push to `dutch-language-pack`.

## Verification summary (end-to-end, once Phase 7 lands)
1. `npx vitest run` — full suite green throughout every phase.
2. Manual device/browser walkthrough in Dutch: Settings toggle, nav, notifications (Phase 1/6), Book 1 lessons + exercises including a Dutch time-phrase answer (Phase 7).
3. `node scripts/check-content.mjs` clean.
4. Ledger (`TRANSLATION-NOTES.md`) reviewed down to zero open items per batch.
