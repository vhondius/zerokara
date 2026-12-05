import { plural } from "./index";
import type { AreaDict } from "./index";

export const home: AreaDict = {
  en: {
    tagline: "personal study companion",
    firstRunTitle: "How this works",
    firstRunDismiss: "Dismiss",
    firstRunLine1: "Start here: 5 short pre-lessons in romaji, then Lesson 1 teaches あいうえお.",
    firstRunLine2: "Each unit is done when every exercise in it has been answered.",
    firstRunLine3:
      "Finish a book and pass its test to open the next one, or test out if you already know it.",
    firstRunCta: "Start with Pre-lesson A →",
    todayLabel: "Today",
    reviewDay: "Review day",
    lessonDay: "Lesson day",
    lessonAndReview: "Lesson and review",
    welcomeBack: "Welcome back!",
    awayDays: (v) => `It's been ${v.n} days. `,
    wasOn: (v) => `You were on ${v.label} — ${v.title}. `,
    startReview: (v) =>
      `Start with a short review of ${v.n} cards; the rest of the backlog comes back over the next few days.`,
    pickUpWhereLeftOff: "Pick up where you left off.",
    strengthen: (v) =>
      `Strengthen what you've learned: ${v.n} ${plural(Number(v.n), "card", "cards")} ready.`,
    everyUnitDone: "Every unit is done — time for the book test.",
    leftNote: (v) =>
      `${v.n} ${plural(Number(v.n), "exercise", "exercises")} left`,
    lessonFinish: (v) => `Finish ${v.label} — ${v.title}. ${v.leftNote}.`,
    lessonNextUp: (v) => `Next up: ${v.label} — ${v.title}.`,
    bothFinish: (v) => `Finish ${v.label} (${v.leftNote}). `,
    bothNextUp: (v) => `Next up: ${v.label}. `,
    cardsToReview: (v) => `${v.n} ${plural(Number(v.n), "card", "cards")} to review.`,
    takeBookTest: (v) => `Take the ${v.title} test →`,
    reviewCards: (v) => `Review ${v.n} ${plural(Number(v.n), "card", "cards")} →`,
    orFinish: (v) => `or finish ${v.label}: ${v.leftNote}`,
    orContinue: (v) => `or continue ${v.label}`,
    finishWithNote: (v) => `Finish ${v.label}: ${v.leftNote} →`,
    continueLabel: (v) => `Continue: ${v.label} →`,
    heroTitle: "Learn Japanese, in the order the book teaches it.",
    heroDesc:
      "Grammar points introduced one at a time. Hiragana in small groups, alongside the grammar that uses it. And whenever you feel like drilling, kana and kanji practice are one click away.",
    courseTitle: "Course",
    courseDesc:
      "Work through pre-lessons and lessons in order. Grammar, culture, writing, vocabulary, and workbook exercises for each unit.",
    courseCta: "Start learning →",
    reviewTitle: "Review",
    reviewDesc:
      "Spaced review for vocabulary, hiragana, and katakana you've already learned — Anki-style flashcards that know what's due.",
    reviewCta: "Start reviewing →",
    practiceTitle: "Practice",
    practiceDesc:
      "Standalone drills for hiragana, katakana, and kanji. Flashcards, stroke order, and quizzes — usable independently of your course progress.",
    practiceCta: "Open practice →",
  },
  nl: {
    tagline: "persoonlijke studiebegeleider",
    firstRunTitle: "Zo werkt het",
    firstRunDismiss: "Negeren",
    firstRunLine1:
      "Begin hier: 5 korte introducties in romaji, daarna leert Les 1 je あいうえお.",
    firstRunLine2: "Een hoofdstuk is klaar wanneer elke oefening erin is beantwoord.",
    firstRunLine3:
      "Maak een boek af en slaag voor de test om het volgende te openen, of doe meteen de test als je het al kent.",
    firstRunCta: "Begin met Introductie A →",
    todayLabel: "Vandaag",
    reviewDay: "Herhaaldag",
    lessonDay: "Lesdag",
    lessonAndReview: "Les en herhaling",
    welcomeBack: "Welkom terug!",
    awayDays: (v) => `Het is ${v.n} dagen geleden. `,
    wasOn: (v) => `Je was bij ${v.label} — ${v.title}. `,
    startReview: (v) =>
      `Begin met een korte herhaling van ${v.n} kaarten; de rest van de achterstand komt de komende dagen terug.`,
    pickUpWhereLeftOff: "Ga verder waar je gebleven was.",
    strengthen: (v) =>
      `Versterk wat je hebt geleerd: ${v.n} ${plural(Number(v.n), "kaart", "kaarten")} klaar.`,
    everyUnitDone: "Elk hoofdstuk is klaar — tijd voor de boektest.",
    leftNote: (v) =>
      `${v.n} ${plural(Number(v.n), "oefening", "oefeningen")} te gaan`,
    lessonFinish: (v) => `Maak ${v.label} — ${v.title} af. ${v.leftNote}.`,
    lessonNextUp: (v) => `Volgende: ${v.label} — ${v.title}.`,
    bothFinish: (v) => `Maak ${v.label} af (${v.leftNote}). `,
    bothNextUp: (v) => `Volgende: ${v.label}. `,
    cardsToReview: (v) => `${v.n} ${plural(Number(v.n), "kaart", "kaarten")} te herhalen.`,
    takeBookTest: (v) => `Doe de test van ${v.title} →`,
    reviewCards: (v) => `Herhaal ${v.n} ${plural(Number(v.n), "kaart", "kaarten")} →`,
    orFinish: (v) => `of maak ${v.label} af: ${v.leftNote}`,
    orContinue: (v) => `of ga verder met ${v.label}`,
    finishWithNote: (v) => `Maak ${v.label} af: ${v.leftNote} →`,
    continueLabel: (v) => `Verder: ${v.label} →`,
    heroTitle: "Leer Japans, in de volgorde die het boek aanhoudt.",
    heroDesc:
      "Grammaticapunten worden één voor één geïntroduceerd. Hiragana in kleine groepjes, samen met de grammatica die het gebruikt. En wanneer je zin hebt om te oefenen, zijn kana- en kanji-oefeningen één klik verwijderd.",
    courseTitle: "Cursus",
    courseDesc:
      "Doorloop introducties en lessen in volgorde. Grammatica, cultuur, schrijven, woordenschat en werkboekoefeningen voor elk hoofdstuk.",
    courseCta: "Begin met leren →",
    reviewTitle: "Herhalen",
    reviewDesc:
      "Herhaling met spreiding voor woordenschat, hiragana en katakana die je al hebt geleerd — Anki-achtige flashcards die weten wat aan de beurt is.",
    reviewCta: "Begin met herhalen →",
    practiceTitle: "Oefenen",
    practiceDesc:
      "Losse oefeningen voor hiragana, katakana en kanji. Flashcards, kalligrafie en quizzen — los van je cursusvoortgang te gebruiken.",
    practiceCta: "Open oefenen →",
  },
};
