import { getActionCard } from "@/entities/lookup/actionCards";
import { inEnglish } from "@/i18n/englishGameData";
import { t } from "@/i18n";

/**
 * The window an action card can be played in, reduced to the one word players
 * scan for: When, After, Action, Combat, Agenda, Start, Before or End.
 */
export function actionCardTiming(alias: string): string | null {
  const translated = getActionCard(alias);
  if (!translated) return null;
  const card = inEnglish(translated);
  const window = card.window?.trim().toLowerCase() ?? "";
  if (window === "action") return t("Action");
  if (/combat|\bhits?\b|sustain damage|bombardment|invasion/.test(window)) {
    return t("Combat");
  }
  if (card.phase === "Agenda" || /agenda|vote/.test(window)) return t("Agenda");
  if (window.startsWith("when")) return t("When");
  if (window.startsWith("after")) return t("After");
  if (window.startsWith("before")) return t("Before");
  if (window.startsWith("at the start")) return t("Start");
  if (window.startsWith("at the end")) return t("End");
  return card.phase && card.phase !== "Any" ? t(card.phase) : null;
}
