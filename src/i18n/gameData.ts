import { abilities } from "@/entities/data/abilities";
import { actionCards } from "@/entities/data/actionCards";
import { agendas } from "@/entities/data/agendas";
import { attachments } from "@/entities/data/attachments";
import { breakthroughs } from "@/entities/data/breakthroughs";
import { leaders, planets, systems } from "@/entities/data/catalogs";
import { explorations } from "@/entities/data/explorations";
import { promissoryNotes } from "@/entities/data/promissoryNotes";
import { publicObjectives } from "@/entities/data/publicObjectives";
import { relics } from "@/entities/data/relics";
import { secretObjectives } from "@/entities/data/secretObjectives";
import { strategyCards } from "@/entities/data/strategyCards";
import { techs } from "@/entities/data/tech";
import type {
  ActionCard,
  ComponentTranslations,
  GameTranslations,
} from "@/entities/data/types";
import { units } from "@/entities/data/units";
import { setFactionNames } from "@/entities/lookup/factions";
import { setTranslatedTiles } from "@/entities/lookup/tileImages";
import { setTranslatedImages } from "@/entities/lookup/translatedImages";
import { forgetEnglish, inEnglish, rememberEnglish } from "./englishGameData";

type Fields = Record<string, string>;

const COMMON_UNLOCKS: Record<string, string> = {
  "Always Unlocked": "Всегда разблокирован",
  "Have 3 scored objectives.": "Выполните 3 цели.",
};

const ACTION_PREFIX = /^действие:\s*/i;

/** The translations keep a leader's timing window as the first line of the text. */
function splitLeaderText(text: string) {
  if (ACTION_PREFIX.test(text)) {
    return {
      abilityWindow: "ДЕЙСТВИЕ",
      abilityText: text.replace(ACTION_PREFIX, ""),
    };
  }
  const window = /^([^\n]+:)\n/.exec(text);
  if (!window) return { abilityWindow: "", abilityText: text };
  return {
    abilityWindow: window[1],
    abilityText: text.slice(window[0].length),
  };
}

/* Extra copies of a card ("assassin2") are listed separately but translated once. */
function findActionCard(translations: ComponentTranslations, card: ActionCard) {
  const own = translations[card.alias];
  if (own) return own;
  const firstCopy = card.alias.replace(/\d+$/, "");
  if (firstCopy === card.alias || !translations[firstCopy]) return undefined;
  const first = actionCards.find(({ alias }) => alias === firstCopy);
  if (!first) return undefined;
  const original = inEnglish(first);
  const isCopy = original.name === card.name && original.text === card.text;
  return isCopy ? translations[firstCopy] : undefined;
}

function translateAll<T extends object>(
  items: readonly T[],
  find: (item: T) => Fields | undefined,
  toFields: (fields: Fields, item: T) => Partial<T>,
) {
  for (const item of items) {
    const fields = find(item);
    if (!fields) continue;
    const translated = toFields(fields, item);
    rememberEnglish(item, Object.keys(translated) as (keyof T)[]);
    Object.assign(item, translated);
  }
}

const asIs = (fields: Fields) => ({ ...fields });

/** A translated card without translated flavor text shows none, as in Discord. */
const withFlavorAs =
  (key: "flavorText" | "flavourText") =>
  ({ flavorText, ...fields }: Fields) => ({
    ...fields,
    ...(flavorText || fields.text ? { [key]: flavorText } : undefined),
  });

/**
 * Writes the translated names and rules texts over the bundled English data.
 * Every lookup and list shares these objects, so all of them follow at once;
 * code that has to read the English keeps doing so through `inEnglish`.
 */
export function translateGameData({
  components,
  tileImages,
  tokenImages = [],
  generalImages = [],
}: GameTranslations) {
  restoreEnglishGameData();
  const from = (folder: string) => components[folder] ?? {};

  translateAll(
    abilities,
    (ability) => from("abilities")[ability.id],
    ({ text, ...names }) =>
      text
        ? {
            ...names,
            window: undefined,
            permanentEffect: undefined,
            windowEffect: text,
          }
        : names,
  );
  translateAll(
    actionCards,
    (card) => findActionCard(from("action_cards"), card),
    withFlavorAs("flavorText"),
  );
  translateAll(agendas, (agenda) => from("agendas")[agenda.alias], asIs);
  translateAll(attachments, (item) => from("attachments")[item.id], asIs);
  translateAll(
    breakthroughs,
    (item) => from("breakthroughs")[item.alias],
    asIs,
  );
  translateAll(
    explorations,
    (card) => from("explores")[card.id],
    withFlavorAs("flavorText"),
  );
  translateAll(
    leaders,
    (leader) =>
      from("leaders")[leader.id] ??
      (leader.unlockCondition in COMMON_UNLOCKS ? {} : undefined),
    ({ text, unlock, flavorText, ...names }, leader) => ({
      ...names,
      ...(flavorText || text ? { flavourText: flavorText } : undefined),
      ...(text ? splitLeaderText(text) : undefined),
      unlockCondition:
        unlock ??
        COMMON_UNLOCKS[leader.unlockCondition] ??
        leader.unlockCondition,
    }),
  );
  translateAll(
    planets,
    (planet) => from("planets")[planet.id],
    ({
      artworkName: _artworkName,
      flavorText,
      legendaryAbilityFlavorText,
      ...fields
    }) => ({
      ...fields,
      flavourText: flavorText,
      legendaryAbilityFlavourText: legendaryAbilityFlavorText,
    }),
  );
  translateAll(
    promissoryNotes,
    (note) => from("promissory_notes")[note.alias],
    asIs,
  );
  translateAll(
    publicObjectives,
    (objective) => from("public_objectives")[objective.alias],
    asIs,
  );
  translateAll(
    relics,
    (relic) => from("relics")[relic.alias],
    withFlavorAs("flavourText"),
  );
  translateAll(
    secretObjectives,
    (objective) => from("secret_objectives")[objective.alias],
    asIs,
  );
  translateAll(
    strategyCards,
    (card) => from("strategy_cards")[card.id],
    ({ name, primary, secondary }) => ({
      name,
      ...(primary && { primaryTexts: primary.split("\n") }),
      ...(secondary && { secondaryTexts: secondary.split("\n") }),
    }),
  );
  translateAll(systems, (system) => from("systems")[system.id], asIs);
  translateAll(techs, (tech) => from("technologies")[tech.alias], asIs);
  translateAll(units, (unit) => from("units")[unit.id], asIs);

  setFactionNames(from("factions"));
  setTranslatedTiles("ru", tileImages);
  setTranslatedImages("ru", [
    ...tokenImages.map((name) => `/tokens/${name}`),
    ...generalImages.map((name) => `/general/${name}`),
  ]);
}

export function restoreEnglishGameData() {
  forgetEnglish();
  setFactionNames({});
  setTranslatedTiles("en", []);
  setTranslatedImages("en", []);
}
