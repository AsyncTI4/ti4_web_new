import { parse } from "@twemoji/parser";
import { cdnImage } from "@/entities/data/cdnImage";
import type { FactionImageMap } from "@/entities/game/types";
import type { ComponentTranslations, PlayerData } from "@/entities/data/types";

let factionNames: ComponentTranslations = {};

/** Sets the factions' names in the active language; without one the id stands in. */
export function setFactionNames(names: ComponentTranslations) {
  factionNames = names;
}

export function getTranslatedFactionName(faction: string): string | undefined {
  const names = factionNames[faction.toLowerCase()];
  return names?.shortName ?? names?.name;
}

/** A faction's name for texts that only know its id. */
export const getFactionName = (faction: string): string =>
  getTranslatedFactionName(faction) ??
  faction.charAt(0).toUpperCase() + faction.slice(1);

const TWEMOJI_VERSION = "17.0.3";

export function getFactionImage(
  faction: string,
  factionImage?: string,
  factionImageType?: string
): string | undefined {
  if (factionImageType === "EMOJI" && factionImage) {
    const emoji = factionImage.trim();
    const [image] = parse(emoji, {
      assetType: "png",
      buildUrl: (codepoints) =>
        cdnImage(`/emojis/twemoji/${TWEMOJI_VERSION}/${codepoints}.png`),
    });
    if (image?.text === emoji) return image.url;
  }
  if (factionImageType === "DISCORD") return factionImage;
  const franken = /^franken(19|2[0-6])$/.exec(faction);
  if (franken) {
    return cdnImage(`/emojis/factions/franken/Franken${franken[1]}.png`);
  }
  return cdnImage(`/factions/${faction}.png`);
}

export function buildFactionImageMap(
  playerData: PlayerData[]
): FactionImageMap {
  return Object.fromEntries(
    playerData.map((player) => [
      player.faction,
      {
        image: player.factionImage ?? "",
        type: player.factionImageType ?? "",
      },
    ]),
  );
}
