import type { PlanetTrait } from "@/entities/game/planetTraits";
import { type Message, msg, t } from "./translate";

const SPECIALTY_LABELS: Partial<Record<string, Message>> = {
  biotic: msg("biotic"),
  cybernetic: msg("cybernetic"),
  propulsion: msg("propulsion"),
  warfare: msg("warfare"),
};

/** A tech specialty in running text, e.g. "warfare". */
export function getSpecialtyName(specialty: string) {
  const key = specialty.toLowerCase();
  return t(SPECIALTY_LABELS[key] ?? key);
}

const TRAIT_LABELS: Record<PlanetTrait, Message> = {
  cultural: msg("Cultural"),
  hazardous: msg("Hazardous"),
  industrial: msg("Industrial"),
};

/** What kind of planet it is, e.g. "Cultural / Hazardous planet". */
export const getTraitsLabel = (traits: PlanetTrait[]) =>
  t("{traits} planet", {
    traits: traits.map((trait) => t(TRAIT_LABELS[trait])).join(" / "),
  });
