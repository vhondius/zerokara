import { plural } from "./index";
import type { AreaDict } from "./index";

export const flashcards: AreaDict = {
  en: {
    cardCounter: (v) => `Card ${v.i} / ${v.total}`,
    tapToFlip: "Tap the card to flip",
    clickOrFToFlip: "Click card or press F to flip · ← → to navigate",
    noCardsDefault: "No cards in this filter yet.",
    prevCard: "← Prev",
    nextCard: "Next →",
    prevCardAria: "Previous card",
    nextCardAria: "Next card",
    strokeCount: (v) => `${v.n} ${plural(Number(v.n), "stroke", "strokes")}`,
    introducedIn: "Introduced in",
    kanaFrontLabel: (v) => `Card showing character ${v.char}. Activate to reveal the answer.`,
    kanaBackLabel: (v) =>
      `Card showing answer ${v.answer} for ${v.char}. Activate to hide the answer.`,
    noCharactersEmpty:
      'No characters in this filter yet. Complete a unit that introduces hiragana, or switch to "All characters".',
  },
  nl: {
    cardCounter: (v) => `Kaart ${v.i} / ${v.total}`,
    tapToFlip: "Tik op de kaart om te draaien",
    clickOrFToFlip: "Klik op de kaart of druk op F om te draaien · ← → om te navigeren",
    noCardsDefault: "Nog geen kaarten in dit filter.",
    prevCard: "← Vorige",
    nextCard: "Volgende →",
    prevCardAria: "Vorige kaart",
    nextCardAria: "Volgende kaart",
    strokeCount: (v) => `${v.n} ${plural(Number(v.n), "streek", "streken")}`,
    introducedIn: "Geïntroduceerd in",
    kanaFrontLabel: (v) => `Kaart toont teken ${v.char}. Activeer om het antwoord te onthullen.`,
    kanaBackLabel: (v) =>
      `Kaart toont antwoord ${v.answer} voor ${v.char}. Activeer om het antwoord te verbergen.`,
    noCharactersEmpty:
      'Nog geen tekens in dit filter. Maak een hoofdstuk af dat hiragana introduceert, of schakel over naar "Alle tekens".',
  },
};
