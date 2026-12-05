import type { AreaDict } from "./index";

export const bookTest: AreaDict = {
  en: {
    bookNotFound: "Book not found",
    backToCourse: "Back to the course",
    courseOverviewBack: "← Course overview",
    bookTestLabel: "Book test",
    checkingProgress: "Checking your progress…",
    testLocked: "Test locked",
    passPreviousBookTest: "Pass the previous book's test first.",
    testOutOfBook: "Test out of this book",
    notFinishedEveryUnit: (v) =>
      `You haven't finished every unit yet (${v.done} of ${v.total} done). If you already know this material, you can take the test now: passing it opens the next book. Your unit progress stays as it is.`,
    questionsSampled: (v) =>
      `${v.count} questions, sampled from every unit. Get ${v.needed} right (${v.pct}%) to pass.`,
    startTestButton: "Start the test",
    orKeepStudying: "Or keep studying — units left:",
    andNMore: (v) => `and ${v.n} more`,
    confirmLeaveTest: "Leave the test? This attempt will be discarded.",
    noTestableExercises: "No testable exercises were found in this book.",
    passedBadge: "✓ Passed",
    notPassedBadge: "✗ Not passed",
    questionsCountLabel: (v) => `${v.correct} / ${v.total} questions`,
    passedNextBook: "Passed — this book is solid. The next book is open.",
    passedLastBook: "Passed — that was the last book.",
    notPassedYet: (v) =>
      `Not passed yet: you needed ${v.needed} of ${v.total}. Review the lessons below and try again.`,
    goToNextBook: (v) => `Go to ${v.title} →`,
    takeTestAgain: "Take the test again",
    reviewTheseLessons: "Review these lessons",
    missedCount: (v) => ` · ${v.n} missed`,
    reviewIncorrectAnswers: "Review incorrect answers",
    resumedAttempt: (v) => `Resumed your saved attempt at question ${v.n}. `,
    staleAttempt:
      "Your saved attempt was from before the lessons changed, so this is a fresh set of questions. ",
    answersSavedNote:
      "Your answers are saved as you go. Only leaving the test on purpose discards this attempt.",
    questionOf: (v) => `Question ${v.current} of ${v.total}`,
    correctMistakesPassMark: (v) =>
      `Correct ${v.correct} · Mistakes ${v.mistakes} · Pass mark ${v.needed} of ${v.total}`,
    finishTest: "Finish test",
    nextQuestion: "Next question",
  },
  nl: {
    bookNotFound: "Boek niet gevonden",
    backToCourse: "Terug naar de cursus",
    courseOverviewBack: "← Cursusoverzicht",
    bookTestLabel: "Boektest",
    checkingProgress: "Je voortgang wordt gecontroleerd…",
    testLocked: "Test vergrendeld",
    passPreviousBookTest: "Slaag eerst voor de test van het vorige boek.",
    testOutOfBook: "Doe de test van dit boek",
    notFinishedEveryUnit: (v) =>
      `Je hebt nog niet elk hoofdstuk afgerond (${v.done} van ${v.total} klaar). Als je deze stof al kent, kun je de test nu doen: slagen opent het volgende boek. Je voortgang per hoofdstuk blijft zoals die is.`,
    questionsSampled: (v) =>
      `${v.count} vragen, uit elk hoofdstuk gehaald. Beantwoord ${v.needed} goed (${v.pct}%) om te slagen.`,
    startTestButton: "Start de test",
    orKeepStudying: "Of blijf studeren — nog te doen:",
    andNMore: (v) => `en nog ${v.n}`,
    confirmLeaveTest: "De test verlaten? Deze poging wordt verwijderd.",
    noTestableExercises: "Er zijn geen testbare oefeningen gevonden in dit boek.",
    passedBadge: "✓ Geslaagd",
    notPassedBadge: "✗ Niet geslaagd",
    questionsCountLabel: (v) => `${v.correct} / ${v.total} vragen`,
    passedNextBook: "Geslaagd — dit boek zit goed. Het volgende boek is open.",
    passedLastBook: "Geslaagd — dat was het laatste boek.",
    notPassedYet: (v) =>
      `Nog niet geslaagd: je had ${v.needed} van ${v.total} nodig. Bekijk de lessen hieronder en probeer het opnieuw.`,
    goToNextBook: (v) => `Ga naar ${v.title} →`,
    takeTestAgain: "Doe de test opnieuw",
    reviewTheseLessons: "Bekijk deze lessen",
    missedCount: (v) => ` · ${v.n} gemist`,
    reviewIncorrectAnswers: "Bekijk de foute antwoorden",
    resumedAttempt: (v) => `Je opgeslagen poging is hervat bij vraag ${v.n}. `,
    staleAttempt:
      "Je opgeslagen poging was van voordat de lessen veranderden, dus dit is een nieuwe set vragen. ",
    answersSavedNote:
      "Je antwoorden worden onderweg opgeslagen. Alleen als je de test bewust verlaat, wordt deze poging verwijderd.",
    questionOf: (v) => `Vraag ${v.current} van ${v.total}`,
    correctMistakesPassMark: (v) =>
      `Goed ${v.correct} · Fouten ${v.mistakes} · Slagingsgrens ${v.needed} van ${v.total}`,
    finishTest: "Test afronden",
    nextQuestion: "Volgende vraag",
  },
};
