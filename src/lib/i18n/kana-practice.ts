import { plural } from "./index";
import type { AreaDict } from "./index";

export const kanaPractice: AreaDict = {
  en: {
    allPracticeBack: "← All practice",
    hiraganaTitle: "Hiragana",
    katakanaTitle: "Katakana",
    kanjiTitle: "Kanji",
    kanjiDesc:
      "Every kanji introduced by a lesson — whether in a dedicated Kanji Lesson or embedded in a regular lesson — with meaning, on'yomi and kun'yomi readings.",
    flashcardsLabel: "Flashcards",
    quizLabel: "Quiz",
    mistakesLabel: (v) => `Mistakes (${v.n})`,
    traceLabel: "Stroke tracing",
    introducedSoFar: (v) => `Introduced so far (${v.n})`,
    allCount: (v) => `All (${v.n})`,
    showingFiltered: (v) =>
      `Showing just ${v.n} ${plural(Number(v.n), "character", "characters")} from that box.`,
    showFullSet: "Show full set",
    noCompletedUnitsPrefix: "No completed units yet. Finish a lesson in ",
    noCompletedUnitsSuffix: 'to unlock its characters here, or switch to "All".',
    noKanjiUnlockedPrefix: "No kanji unlocked yet. Finish a lesson that introduces kanji in ",
    noKanjiUnlockedSuffix: 'to unlock its kanji here, or switch to "All".',
    learnLink: "Learn",
    noMistakes: "No mistakes to review — nice work!",
  },
  nl: {
    allPracticeBack: "← Alle oefeningen",
    hiraganaTitle: "Hiragana",
    katakanaTitle: "Katakana",
    kanjiTitle: "Kanji",
    kanjiDesc:
      "Elke kanji die door een les wordt geïntroduceerd — in een speciale Kanji-les of binnen een gewone les — met betekenis, on'yomi- en kun'yomi-lezingen.",
    flashcardsLabel: "Flashcards",
    quizLabel: "Quiz",
    mistakesLabel: (v) => `Fouten (${v.n})`,
    traceLabel: "Kalligrafie",
    introducedSoFar: (v) => `Tot nu toe geïntroduceerd (${v.n})`,
    allCount: (v) => `Alle (${v.n})`,
    showingFiltered: (v) =>
      `Toont alleen ${v.n} ${plural(Number(v.n), "teken", "tekens")} uit dat vakje.`,
    showFullSet: "Toon volledige set",
    noCompletedUnitsPrefix: "Nog geen hoofdstukken afgerond. Maak een les af in ",
    noCompletedUnitsSuffix: 'om de tekens hier te ontgrendelen, of schakel over naar "Alle".',
    noKanjiUnlockedPrefix: "Nog geen kanji ontgrendeld. Maak een les af die kanji introduceert in ",
    noKanjiUnlockedSuffix: 'om de kanji hier te ontgrendelen, of schakel over naar "Alle".',
    learnLink: "Leren",
    noMistakes: "Geen fouten om te herhalen — goed gedaan!",
  },
};
