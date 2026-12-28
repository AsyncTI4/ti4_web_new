import type { HyperlaneStyle } from "@/entities/game/customHyperlanes";
import { calculateTilePositions } from "@/entities/geometry/tilePositioning";
import type {
  PlayerDataResponse,
  WebScoreBreakdown,
  CapacityUsage,
  FactionUnits,
  BorderAnomalyInfo,
  Point,
  RGBColor,
  TileUnitData,
} from "@/entities/data/types";
import type { HexSide } from "@/entities/geometry/hexagonUtils";
import { EntityStack } from "@/entities/positioning";
import type { GameSubEvent } from "@/entities/data/types";

export type RetreatSubEvent = Extract<GameSubEvent, { type: "RETREAT" }>;
export type CombatReplayEvent = Extract<GameSubEvent, { type: "COMBAT" }>;

export type MapStatePreview = {
  mapState: string;
  previousMapState?: string;
  movementState?: string | null;
  retreats?: RetreatSubEvent[];
  combats?: CombatReplayEvent[];
  activeFaction?: string | null;
  tacticalPosition?: string | null;
};

export type FactionImageMap = Record<string, { image: string; type: string }>;

type FactionColorData = {
  faction: string;
  color: string;
  optimizedColor: RGBColor;
};

/** Keyed by both faction and color. */
export type FactionColorMap = Record<string, FactionColorData>;

export type TilePdsEntry = {
  faction: string;
  color: string;
  count: number;
  expected: number;
};

export type GameData = {
  tiles: Record<string, Tile>;
  /** Retained without inventing map coordinates for unsupported bot positions. */
  unpositionedTileData: Record<string, TileUnitData>;
  unsupportedPositions: string[];
  tilePositions: string[];
  factionColorMap: FactionColorMap;
  originalFactionColorMap: FactionColorMap;
  factionImageMap: FactionImageMap;
  tilesWithPds: Set<string>;
  pdsByTile: Record<string, TilePdsEntry[]>;

  armyRankings: Record<string, number>;

  playerData: PlayerDataResponse["playerData"];
  objectives: PlayerDataResponse["objectives"];
  lawsInPlay: PlayerDataResponse["lawsInPlay"];
  strategyCards: PlayerDataResponse["strategyCards"];
  strategyCardIdMap?: PlayerDataResponse["strategyCardIdMap"];
  vpsToWin: PlayerDataResponse["vpsToWin"];
  cardPool: PlayerDataResponse["cardPool"];
  versionSchema?: PlayerDataResponse["versionSchema"];
  ringCount: PlayerDataResponse["ringCount"];
  gameRound: PlayerDataResponse["gameRound"];
  gameName: PlayerDataResponse["gameName"];
  gameCustomName?: PlayerDataResponse["gameCustomName"];
  statTilePositions: PlayerDataResponse["statTilePositions"];
  calculatedTilePositions: ReturnType<typeof calculateTilePositions>;
  tableTalkJumpLink?: PlayerDataResponse["tableTalkJumpLink"];
  actionsJumpLink?: PlayerDataResponse["actionsJumpLink"];
  playerScoreBreakdowns?: Record<string, WebScoreBreakdown>;
  planetExpeditions: PlayerDataResponse["planetExpeditions"];
  planetIdToPlanetTile: Record<string, TilePlanet>;
  isTwilightsFallMode?: boolean;
  customHyperlaneStyle: HyperlaneStyle;
  fogTiles?: PlayerDataResponse["fogTiles"];
};

export type Tile = {
  controlledBy: string | undefined;
  position: string;
  systemId: string;
  tokens: string[];
  unitsByFaction: FactionUnits;
  planets: Record<string, TilePlanet>;
  hasAnomaly: boolean;
  hasTechSkips: boolean;
  hasAttachments: boolean;
  properties: {
    x: number;
    y: number;
    hexOutline: {
      points: Point[];
      sides: HexSide[];
      midpoints: Point[];
    };
  };
  highestProduction: number;
  largestCapacity?: CapacityUsage;
  commandCounters: string[];
  entityPlacements: EntityStack[];
  borderAnomalies?: BorderAnomalyInfo[];
  /** Connection matrix of a custom ("hl") hyperlane tile. */
  customHyperlane?: string;
};

export type PrePlacementTile = Omit<Tile, "entityPlacements">;

export type TilePlanet = {
  controlledBy: string | null | undefined;
  commodities: number | null;
  planetaryShield: boolean;
  tokens: string[];
  attachments: string[];
  actionCards: string[];
  unitsByFaction: FactionUnits;
  techSpecialties: string[];
  exhausted: boolean;
  resources?: number | null;
  influence?: number | null;
};
