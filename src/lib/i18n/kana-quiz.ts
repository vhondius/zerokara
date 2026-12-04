import type { AreaDict } from "./index";

export const kanaQuiz: AreaDict = {
  en: {
    defaultEmptyMessage: "No characters in this filter yet.",
    kanaToRomaji: "Kana → romaji",
    romajiToKana: "Romaji → kana",
    multipleChoice: "Multiple choice",
    typeAnswer: "Type answer",
    scoreLine: (v) => `Score ${v.right} / ${v.total} · ${v.streak} in a row`,
    bestSuffix: (v) => ` · best ${v.best}`,
    whatDoesKanjiMean: "What does this kanji mean?",
    readThisCharacter: "Read this character",
    whichKanjiMeansThis: "Which kanji means this?",
    writeThisRomajiAsKana: "Write this romaji as kana",
    multipleChoiceAnswersAria: "Multiple choice answers",
    answerAria: (v) =>
      v.shortcut ? `Answer ${v.c}. Keyboard shortcut ${v.shortcut}.` : `Answer ${v.c}.`,
    placeholderMeaning: "meaning",
    placeholderRomaji: "romaji",
    checkButton: "Check",
    correct: "✓ Correct",
    notQuiteAnswer: "✗ Not quite — answer: ",
    nextQuestion: "Next question",
    introducedIn: "Introduced in",
  },
  nl: {
    defaultEmptyMessage: "Nog geen tekens in dit filter.",
    kanaToRomaji: "Kana → romaji",
    romajiToKana: "Romaji → kana",
    multipleChoice: "Meerkeuze",
    typeAnswer: "Antwoord typen",
    scoreLine: (v) => `Score ${v.right} / ${v.total} · ${v.streak} op een rij`,
    bestSuffix: (v) => ` · beste ${v.best}`,
    whatDoesKanjiMean: "Wat betekent deze kanji?",
    readThisCharacter: "Lees dit teken",
    whichKanjiMeansThis: "Welke kanji betekent dit?",
    writeThisRomajiAsKana: "Schrijf deze romaji als kana",
    multipleChoiceAnswersAria: "Meerkeuze-antwoorden",
    answerAria: (v) =>
      v.shortcut
        ? `Antwoord ${v.c}. Toetsenbordsnelkoppeling ${v.shortcut}.`
        : `Antwoord ${v.c}.`,
    placeholderMeaning: "betekenis",
    placeholderRomaji: "romaji",
    checkButton: "Controleren",
    correct: "✓ Correct",
    notQuiteAnswer: "✗ Niet helemaal — antwoord: ",
    nextQuestion: "Volgende vraag",
    introducedIn: "Geïntroduceerd in",
  },
};
