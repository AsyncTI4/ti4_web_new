import { create } from "zustand";
import {
  loadStoredChoice,
  saveStoredChoice,
} from "@/utils/localStorageSettings";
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
  failed: Language | null;
};

export const useLanguageStore = create<LanguageStore>(() => ({
  preference: loadStoredChoice(STORAGE_KEY, LANGUAGES),
  gameLanguages: {},
  settled: null,
  failed: null,
}));

export function setLanguagePreference(preference: Language | null) {
  saveStoredChoice(STORAGE_KEY, preference ?? "auto", "language");
  useLanguageStore.setState({ preference });
}

export const useLanguagePreference = () =>
  useLanguageStore((state) => state.preference);

/** The viewer's choice, else the language of the open game, else the browser's. */
export function requestedLanguage(
  state: LanguageStore,
  gameId: string | undefined,
) {
  if (state.preference) return state.preference;
  return (gameId && state.gameLanguages[gameId]) || browserLanguage();
}

export const useRequestedLanguage = (gameId: string | undefined) =>
  useLanguageStore((state) => requestedLanguage(state, gameId));

export const useSettledLanguage = () =>
  useLanguageStore((state) => state.settled);

/** Records the language the bot says a game is played in. */
export function setGameLanguage(gameId: string, tag: string | undefined) {
  const language = tag ? parseLanguage(tag) : browserLanguage();
  useLanguageStore.setState((state) =>
    state.gameLanguages[gameId] === language
      ? state
      : { gameLanguages: { ...state.gameLanguages, [gameId]: language } },
  );
}

/** Whether the texts of the language this game should show in are in place. */
export function isGameLanguageSettled(state: LanguageStore, gameId: string) {
  const requested = requestedLanguage(state, gameId);
  return (
    gameId in state.gameLanguages &&
    (state.settled === requested || state.failed === requested)
  );
}

export const useIsGameLanguageSettled = (gameId: string) =>
  useLanguageStore((state) => isGameLanguageSettled(state, gameId));

export const useFailedLanguage = () =>
  useLanguageStore((state) => state.failed);

let requestId = 0;
let restoreEnglish: (() => void) | undefined;

function activateEnglish() {
  restoreEnglish?.();
  restoreEnglish = undefined;
  setMessages({}, undefined);
}

function finish(settled: Language, failed: Language | null = null) {
  document.documentElement.lang = settled;
  useLanguageStore.setState({ settled, failed });
}

export async function settleLanguage(language: Language) {
  const id = ++requestId;
  if (language === "en") {
    activateEnglish();
    finish("en");
    return;
  }

  try {
    const russian = await import("./russian");
    if (id !== requestId) return;
    restoreEnglish = russian.restoreEnglishGameData;
    russian.activateRussian();
    finish("ru");
  } catch (error) {
    if (id !== requestId) return;
    console.error("Could not load the Russian texts", error);
    activateEnglish();
    finish("en", language);
  }
}
