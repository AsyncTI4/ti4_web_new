import { agendas } from "@/entities/data/agendas";
import { secretObjectives } from "@/entities/data/secretObjectives";
import type {
  LawInPlay,
  Objective,
  Objectives,
  PlayerDataResponse,
  ScoreBreakdownEntry,
  ScoringOpportunity,
  StrategyCard,
} from "@/entities/data/types";
import { getAgendaData } from "@/entities/lookup/agendas";
import { getPlanetData } from "@/entities/lookup/planets";
import { getPublicObjectiveData } from "@/entities/lookup/publicObjectives";
import { getSecretObjectiveData } from "@/entities/lookup/secretObjectives";
import { getStrategyCardById } from "@/entities/lookup/strategyCards";
import { getColorName } from "./colorNames";
import { inEnglish, isTranslated } from "./englishGameData";
import { getLocale, type Message, msg, t } from "./translate";

/** Texts the bot always sends in English, listed so each one gets a translation. */
export const SERVER_TEXTS = [
  msg("Custodian/Imperial"),
  msg("Imperial Rider"),
  msg("Political Censure"),
  msg("Seed of an Empire"),
  msg("Styx Win"),
  msg("Ixthian Rex Point"),
  msg("Shard of the Throne"),
  msg("The Crown of Emphidia"),
  msg("Crown of Emphidia"),
  msg("Book of Latvinia"),
  msg("Control Ordinian"),
  msg("Liberate Ordinian"),
  msg("Stellar Atomics"),
  msg("Ascend"),
  msg("Zealous Orthodoxy"),
  msg("Coatl Control"),
  msg("Coatl HS"),
  msg("The Starlight Throne"),
  msg("Voice of the Council"),
  msg("Sovereign Crown"),
  msg("Styx"),
  msg("Custodians"),
  msg("Drawn Secret"),
  msg("Imperial Point"),
  msg("Imperial Point (or draw secret)"),
  msg("Imperial Point (Winnu Hero)"),
  msg("Can draw 1 more secret this round"),
  msg("Tomb of Emphidia not in play"),
];

/** How a technology was paid for and gained, as the event log spells it out. */
export const TECH_SOURCES = [
  msg("Res"),
  msg("Inf"),
  msg("Tgsonly"),
  msg("Free"),
  msg("Nopay"),
  msg("Component"),
  msg("Breakthrough"),
  msg("Share Knowledge"),
];

/** What an agenda asks for, as the official cards say it. */
export const AGENDA_TARGETS = [
  msg("For/Against"),
  msg("Edict"),
  msg("Elect Law"),
  msg("Elect Leader Type"),
  msg("Elect Non-Home Planet"),
  msg("Elect Non-Home Planet Other Than Mecatol Rex"),
  msg("Elect Planet"),
  msg("Elect Planet Trait"),
  msg("Elect Player"),
  msg("Elect Public Objective"),
  msg("Elect Relic"),
  msg("Elect Scored Secret Objective"),
  msg("Elect Strategy Card"),
  msg("Elect Unit Type"),
];

const OPPORTUNITY_LABELS: Record<ScoringOpportunity, Message> = {
  STATUS_PHASE: msg("status phase"),
  IMPERIAL: msg("imperial"),
  WINNU_HERO: msg("winnu hero"),
};

/** A secret scored through the "Plotted" ability: "(Plotted) Seize an Icon". */
function translatePlotted(name: string) {
  const secretName = /^\(Plotted\) (.+)$/.exec(name)?.[1];
  if (!secretName) return null;
  const secret = secretObjectives.find(
    (item) => isTranslated(item) && inEnglish(item).name === secretName,
  );
  return t("(Plotted) {secret}", { secret: secret?.name ?? secretName });
}

/** One-off point sources come by name, numbered when there are several: "Imperial Rider (2)". */
function translatePointSource(name: string) {
  const plotted = translatePlotted(name);
  if (plotted) return plotted;
  /* The point for holding Styx is named after the planet's legendary ability. */
  const styx = getPlanetData("styx");
  if (styx && inEnglish(styx).legendaryAbilityName === name) {
    return styx.legendaryAbilityName ?? name;
  }
  const number = / \(\d+\)$/.exec(name)?.[0] ?? "";
  const base = name.slice(0, name.length - number.length);
  const agenda = agendas.find(
    (item) => isTranslated(item) && inEnglish(item).name === base,
  );
  return (agenda?.name ?? t(base)) + number;
}

function translateObjective(objective: Objective): Objective {
  if (!objective.revealed) return objective;
  const card = getPublicObjectiveData(objective.key);
  if (!card) return { ...objective, name: translatePointSource(objective.name) };
  return isTranslated(card) ? { ...objective, name: card.name } : objective;
}

function translateObjectives(objectives: Objectives): Objectives {
  return {
    stage1Objectives: objectives.stage1Objectives.map(translateObjective),
    stage2Objectives: objectives.stage2Objectives.map(translateObjective),
    customObjectives: objectives.customObjectives.map(translateObjective),
    allObjectives: objectives.allObjectives.map(translateObjective),
  };
}

function translateLaw(law: LawInPlay): LawInPlay {
  const agenda = getAgendaData(law.id);
  if (!agenda || !isTranslated(agenda)) return law;
  const { name, text1, text2 } = agenda;
  /* The reminder text has no translation, so the card's own text stands in. */
  return { ...law, name, text1, text2: text2 ?? "", mapText: text1 };
}

function translateStrategyCard(card: StrategyCard): StrategyCard {
  const definition = getStrategyCardById(card.id);
  if (!definition || !isTranslated(definition)) return card;
  return { ...card, name: definition.name };
}

/** The card names and texts the bot sends in English, in the active language. */
export function translateServerTexts(
  data: Pick<PlayerDataResponse, "objectives" | "lawsInPlay" | "strategyCards">,
) {
  return {
    objectives: data.objectives && translateObjectives(data.objectives),
    lawsInPlay: data.lawsInPlay?.map(translateLaw),
    strategyCards: data.strategyCards?.map(translateStrategyCard),
  };
}

/** Who or what a law elected, by name: the bot sends planets and secrets as ids. */
export function getElectedName({ electedInfo, electedType }: LawInPlay) {
  if (!electedInfo) return null;
  if (electedType === "planet") {
    return getPlanetData(electedInfo)?.name ?? electedInfo;
  }
  if (electedType === "objective") {
    return getSecretObjectiveData(electedInfo)?.name ?? electedInfo;
  }
  return electedInfo;
}

function getScoredCardName({ type, objectiveKey }: ScoreBreakdownEntry) {
  if (!objectiveKey) return null;
  if (type === "SECRET") return getSecretObjectiveData(objectiveKey)?.name;
  return getPublicObjectiveData(objectiveKey)?.name;
}

/** What a line of the score breakdown stands for, e.g. "Expand Borders (status phase or imperial)". */
export function describeScoreEntry(entry: ScoreBreakdownEntry): string {
  const description = entry.description ?? "";
  if (entry.supportColor) {
    return t("Support for the Throne ({color})", {
      color: getColorName(entry.supportColor),
    });
  }
  if (entry.type === "IMPERIAL") return t(description);
  if (entry.state === "SCORED" && getLocale() === "ru") {
    if (entry.type === "CUSTODIAN") return t("Custodians token");
    if (entry.type === "STYX") {
      return getPlanetData("styx")?.legendaryAbilityName ?? t("Styx");
    }
  }

  const name = getScoredCardName(entry) ?? null;
  const opportunities = entry.scoringOpportunities;
  if (opportunities?.length) {
    const source = name ?? (entry.type === "CUSTODIAN" ? t("Custodians") : null);
    const ways = opportunities
      .map((opportunity) => t(OPPORTUNITY_LABELS[opportunity]))
      .join(` ${t("or")} `);
    return source ? `${source} (${ways})` : description;
  }
  if (name && entry.state !== "POTENTIAL") return name;
  return translatePointSource(description);
}
