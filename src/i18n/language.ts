import { create } from "zustand";
import { loadStoredChoice, saveStoredChoice } from "@/utils/localStorageSettings";
import { setMessages } from "./translate";

export const LANGUAGES = ["en", "ru"] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = "ti4_language";

const parseLanguage = (tag: string | undefined): Language =>
  LANGUAGES.find((language) => language === tag) ?? "en";

const browserLanguage = () => parseLanguage(navigator.language.split("-")[0]);

type LanguageStore = {
  /** The viewer's own choice, or null to follow the game or the browser. */
  preference: Language | null;
  /** The language each opened game is played in. */
  gameLanguages: Record<string, Language>;
  /** The last language asked for whose texts are in place. */
  settled: Language | null;
};

const useLanguageStore = create<LanguageStore>(() => ({
  preference: loadStoredChoice(STORAGE_KEY, LANGUAGES),
  gameLanguages: {},
  settled: null,
}));

export function setLanguagePreference(preference: Language | null) {
  saveStoredChoice(STORAGE_KEY, preference ?? "auto", "language");
  useLanguageStore.setState({ preference });
}

export const useLanguagePreference = () =>
  useLanguageStore((state) => state.preference);

/** The viewer's choice, else the language of the open game, else the browser's. */
function requestedLanguage(state: LanguageStore, gameId: string | undefined) {
  if (state.preference) return state.preference;
  return (gameId && state.gameLanguages[gameId]) || browserLanguage();
}

export const useRequestedLanguage = (gameId: string | undefined) =>
  useLanguageStore((state) => requestedLanguage(state, gameId));

export const useSettledLanguage = () =>
  useLanguageStore((state) => state.settled);

/** Records the language the bot says a game is played in. */
export function setGameLanguage(gameId: string, tag: string | undefined) {
  const language = parseLanguage(tag);
  useLanguageStore.setState((state) =>
    state.gameLanguages[gameId] === language
      ? state
      : { gameLanguages: { ...state.gameLanguages, [gameId]: language } },
  );
}

/** Whether the texts of the language this game should show in are in place. */
export const useIsGameLanguageSettled = (gameId: string) =>
  useLanguageStore(
    (state) =>
      gameId in state.gameLanguages &&
      state.settled === requestedLanguage(state, gameId),
  );

async function loadTexts(language: Language) {
  if (language === "ru") {
    const { activateRussian } = await import("./russian");
    activateRussian();
    return;
  }
  /* English is what the data ships with, so there is only something to undo
     after another language was active. */
  if (useLanguageStore.getState().settled === null) return;
  const { restoreEnglishGameData } = await import("./gameData");
  restoreEnglishGameData();
  setMessages({}, undefined);
}

let latestRequest: Language | null = null;

/** Puts a language's texts in place. A failed download leaves the site as it was. */
export async function settleLanguage(language: Language) {
  latestRequest = language;
  try {
    await loadTexts(language);
  } catch (error) {
    console.error(`Could not load the ${language} texts`, error);
  }
  if (latestRequest !== language) return;
  document.documentElement.lang = language;
  useLanguageStore.setState({ settled: language });
}
