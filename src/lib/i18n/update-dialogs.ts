import type { AreaDict } from "./index";

export const updateDialogs: AreaDict = {
  en: {
    whatsNewAria: "What's new",
    whatsNewTitle: "What's new",
    closeAria: "Close",
    gotIt: "Got it",
    updateAvailableAria: "Update available",
    updateAvailableTitle: (v) => `Update available — v${v.version}`,
    downloadingNote: "Downloading… the installer opens when it's done.",
    couldntUpdate: (v) => `Couldn't update: ${v.error}`,
    laterButton: "Later",
    tryAgainButton: "Try again",
    downloadInstallButton: "Download & install",
  },
  nl: {
    whatsNewAria: "Wat is er nieuw",
    whatsNewTitle: "Wat is er nieuw",
    closeAria: "Sluiten",
    gotIt: "Begrepen",
    updateAvailableAria: "Update beschikbaar",
    updateAvailableTitle: (v) => `Update beschikbaar — v${v.version}`,
    downloadingNote: "Downloaden… het installatieprogramma opent zodra het klaar is.",
    couldntUpdate: (v) => `Kan niet updaten: ${v.error}`,
    laterButton: "Later",
    tryAgainButton: "Opnieuw proberen",
    downloadInstallButton: "Downloaden & installeren",
  },
};
