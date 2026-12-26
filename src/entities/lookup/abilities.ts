import { abilities } from "@/entities/data/abilities";
import { indexBy } from "@/entities/lookup/indexBy";
import { inEnglish } from "@/i18n/englishGameData";
import type { Ability } from "@/entities/data/types";

const abilitiesMap = indexBy(abilities, (ability) => ability.id);

export function getAbility(abilityId: string): Ability | undefined {
  return abilitiesMap.get(abilityId);
}

export type AbilityKind = "action" | "triggered" | "passive";

const ACTION_PATTERN = /^ACTION\b|\bACTION:/;

/** How a faction ability is used: as an action, in a timing window, or always on. */
export function getAbilityKind(ability: Ability): AbilityKind {
  const { window, windowEffect, permanentEffect } = inEnglish(ability);
  const texts = [window, windowEffect, permanentEffect];
  if (texts.some((text) => text && ACTION_PATTERN.test(text))) return "action";
  if (window) return "triggered";
  return "passive";
}
