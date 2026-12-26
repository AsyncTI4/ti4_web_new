import { getTileById } from "@/entities/lookup/systems";
import { getTokenData } from "@/entities/lookup/tokens";
import type { Tile } from "@/entities/game/types";
import {
  SYSTEM_ANOMALY_FLAGS,
  TOKEN_ANOMALY_FLAGS,
  wormholesOnTile,
  type AnomalyId,
} from "@/entities/game/anomalies";
import { type Message, msg, t } from "@/i18n";

export { systemAnomalies } from "@/entities/game/anomalies";

/**
 * One movement-relevant fact about a system, with the rule that governs it.
 *
 * The map draws these features as art and trusts the player to know the rules;
 * the dossier is where they get named and explained. Rule text is authored
 * from the LRR (base anomalies, wormholes, frontier), Thunder's Edge rulings
 * (ingress / entropic scar), and the async homebrew borders — the homebrew
 * summaries are best-effort and flagged for audit in the PR.
 */
type SystemFeature = {
  id: string;
  name: string;
  /** Token sprite under /tokens/, when the feature has one. */
  imagePath?: string;
  /** Single glyph drawn as a medallion (wormhole letters). */
  glyph?: string;
  rule: string;
  /** Supplementary line — wormhole link positions, border edge, etc. */
  detail?: string;
};

type Rule = { name: Message; rule: Message };

const translated = ({ name, rule }: Rule) => ({ name: t(name), rule: t(rule) });

const ANOMALY_RULES: Record<AnomalyId, Rule> = {
  asteroidField: {
    name: msg("Asteroid Field"),
    rule: msg("A ship cannot move into or through an asteroid field. Antimass Deflectors lifts this restriction."),
  },
  nebula: {
    name: msg("Nebula"),
    rule: msg("A ship can only move into a nebula if it is the active system, and never through one. A ship that begins its movement here treats its move value as 1, and if space combat occurs, the defender applies +1 to each combat roll."),
  },
  supernova: {
    name: msg("Supernova"),
    rule: msg("A ship cannot move into or through a supernova. The Embers of Muaat's Magmus Reactor is the known exception."),
  },
  gravityRift: {
    name: msg("Gravity Rift"),
    rule: msg("A ship moving out of or through a gravity rift applies +1 to its move value, then rolls a die as it exits: on 1–3 the ship, and everything it transports, is removed from the board."),
  },
  entropicScar: {
    name: msg("Entropic Scar"),
    rule: msg("Unit abilities cannot be used by or against units here (text abilities still function), and wormholes cannot be placed in this system. At the start of the status phase, a player with ships here may spend a strategy token to gain one of their faction technologies, ignoring its prerequisites."),
  },
};

const WORMHOLE_GLYPHS: Record<string, string> = {
  ALPHA: "α",
  BETA: "β",
  GAMMA: "γ",
  DELTA: "δ",
  EPSILON: "ε",
  ETA: "η",
  IOTA: "ι",
  THETA: "θ",
  KAPPA: "κ",
  ZETA: "ζ",
};

const TOKEN_RULES: Record<
  string,
  Rule & { imagePath?: string }
> = {
  frontier: {
    name: msg("Frontier Token"),
    rule: msg("An unexplored reach of space. A player with Dark Energy Tap (or the Empyrean) explores this token when they activate the system with one or more of their ships in it."),
    imagePath: "token_frontier.png",
  },
  ingress: {
    name: msg("Ingress"),
    rule: msg("A tear leading into the Fracture. This system is adjacent to every egress system inside the Fracture — but never to another ingress."),
    imagePath: "token_ingress.png",
  },
  egress: {
    name: msg("Egress"),
    rule: msg("A tear leading out of the Fracture. This system is adjacent to every ingress system inside the Fracture — but never to another egress."),
    imagePath: "token_egress.png",
  },
  custodian: {
    name: msg("Custodians"),
    rule: msg("The Custodians still hold Mecatol Rex. A player must spend 6 influence to commit ground forces here; doing so removes the token and scores a victory point."),
    imagePath: "token_custodian.png",
  },
  sleeper: {
    name: msg("Sleeper Token"),
    rule: msg("A Titans of Ul sleeper waits beneath the surface. The Titans may awaken it, replacing it with their PDS or units."),
    imagePath: "token_sleeper.png",
  },
};

const BORDER_RULES: Partial<Record<string, Rule>> = {
  void_tether: {
    name: msg("Void Tether"),
    rule: msg("The systems on either side of this edge are treated as not adjacent — ships cannot move directly across it."),
  },
  spatial_tear: {
    name: msg("Spatial Tear"),
    rule: msg("A rupture along this border. Movement directly across this edge is blocked."),
  },
};

const WORMHOLE_NAMES: Record<string, Message> = {
  alpha: msg("Alpha wormhole"),
  beta: msg("Beta wormhole"),
  gamma: msg("Gamma wormhole"),
  delta: msg("Delta wormhole"),
  epsilon: msg("Epsilon wormhole"),
};

/** Hex sides in tile-direction order, for naming a border anomaly's edge. */
const EDGE_NAMES = [
  msg("N||direction"),
  msg("NE"),
  msg("SE"),
  msg("S||direction"),
  msg("SW"),
  msg("NW"),
];

function titleCaseFromId(id: string): string {
  return id
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Ring positions of every other system sharing this wormhole type. */
function linkedPositions(
  wormholeType: string,
  ownPosition: string,
  allTiles: Record<string, Tile>,
): string[] {
  return Object.values(allTiles)
    .filter(
      (tile) =>
        tile.position !== ownPosition &&
        wormholesOnTile(tile).includes(wormholeType),
    )
    .map((tile) => tile.position)
    .sort();
}

export function getSystemFeatures(
  tile: Tile,
  allTiles: Record<string, Tile>,
): SystemFeature[] {
  const tileData = getTileById(tile.systemId);
  const features: SystemFeature[] = [];

  for (const [flag, anomalyId] of SYSTEM_ANOMALY_FLAGS) {
    if (tileData?.[flag]) {
      features.push({ id: anomalyId, ...translated(ANOMALY_RULES[anomalyId]) });
    }
  }
  if (tileData?.hasIngress) {
    features.push({ id: "ingress", ...translated(TOKEN_RULES.ingress) });
  }
  if (tileData?.hasEgress) {
    features.push({ id: "egress", ...translated(TOKEN_RULES.egress) });
  }

  for (const wormholeType of wormholesOnTile(tile)) {
    const glyph = WORMHOLE_GLYPHS[wormholeType] ?? wormholeType.toLowerCase();
    const links = linkedPositions(wormholeType, tile.position, allTiles);
    features.push({
      id: `wormhole-${wormholeType}`,
      glyph,
      name: t(WORMHOLE_NAMES[wormholeType.toLowerCase()] ?? "{glyph} Wormhole", { glyph }),
      rule: t("Systems that contain matching wormholes are adjacent to each other for all purposes, including movement and neighboring effects."),
      detail:
        links.length > 0
          ? t("Linked to {positions}", { positions: links.join(" · ") })
          : t("No matching wormhole is on the board."),
    });
  }

  for (const tokenId of tile.tokens) {
    const tokenData = getTokenData(tokenId);
    // Wormhole tokens already surfaced above; skip their token entry.
    if (tokenData?.wormholes?.length) continue;

    const tokenAnomaly = TOKEN_ANOMALY_FLAGS.find(
      ([flag]) => tokenData?.[flag],
    );
    if (tokenData && tokenAnomaly) {
      features.push({
        id: tokenId,
        imagePath: tokenData.imagePath,
        ...translated(ANOMALY_RULES[tokenAnomaly[1]]),
      });
      continue;
    }

    const known = TOKEN_RULES[tokenId];
    if (known) {
      if (features.some((feature) => feature.id === tokenId)) continue;
      features.push({
        id: tokenId,
        ...translated(known),
        imagePath: known.imagePath ?? tokenData?.imagePath,
      });
      continue;
    }

    // Unfamiliar tokens still get named — the dossier's job is that nothing
    // on the tile stays a mystery, even when we can't cite its rule.
    if (tokenData) {
      features.push({
        id: tokenId,
        name: titleCaseFromId(tokenId),
        rule: "",
        imagePath: tokenData.imagePath,
      });
    }
  }

  for (const border of tile.borderAnomalies ?? []) {
    const known = BORDER_RULES[border.type.toLowerCase()];
    features.push({
      id: `border-${border.type}-${border.direction}`,
      name: known ? t(known.name) : titleCaseFromId(border.type),
      rule: t(
        known?.rule ??
          msg("A border anomaly on this edge alters adjacency with the neighboring system."),
      ),
      detail: t("{direction} edge", {
        direction: t(EDGE_NAMES[border.direction] ?? String(border.direction)),
      }),
    });
  }

  return features;
}
