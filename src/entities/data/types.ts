export type Point = { x: number; y: number };

export type RGBColor = { red: number; green: number; blue: number };

/** Unit counts by state: [healthy, damaged, galvanized, galvanized + damaged]. */
export type StateCounts = [number, number, number, number];

export type Breakthrough = {
  alias: string;
  name: string;
  displayName?: string;
  faction: string;
  synergy: string[];
  text: string;
  source: string;
  shortName?: string;
  shrinkName?: boolean;
  imageURL?: string;
  homebrewReplacesID?: string;
  notes?: string;
};
type PlanetType =
  | "FACTION"
  | "CULTURAL"
  | "INDUSTRIAL"
  | "HAZARDOUS"
  | "NONE"
  | "MR"
  | "SPACESTATION"
  | "LIGHTNING"
  | "FAKE";

export type TileData = {
  id: string;
  name?: string | null;
  aliases?: string[] | null;
  imagePath: string;
  planets?: string[];
  shipPositionsType?: string | null;
  spaceTokenLocations?: Point[] | null;
  wormholes?: (string | null)[] | null;
  isHyperlane?: boolean;
  isAsteroidField?: boolean;
  isSupernova?: boolean;
  isNebula?: boolean;
  isGravityRift?: boolean;
  isScar?: boolean;
  isFracture?: boolean;
  hasIngress?: boolean;
  hasEgress?: boolean;
  // Alternate field names retained in the published system catalog.
  isAstroid?: boolean;
  isRift?: boolean;
  isNebulae?: boolean;
  hasingress?: boolean;
  imageURL?: string;
  source: string;
  tileBack?: string;
  valid?: boolean;
};

export type EntityData = {
  entityId: string;
  entityType: "unit" | "token" | "attachment" | "actioncard";
  count: number;
  unitStates?: StateCounts;
  sustained?: number | null;
};

export type Unit = {
  id: string;
  baseType: string;
  asyncId: string;
  name: string;
  source: string;
  upgradesToUnitId?: string;
  upgradesFromUnitId?: string;
  requiredTechId?: string;
  faction?: string;
  subtitle?: string;
  moveValue?: number;
  capacityValue?: number;
  capacityUsed?: number;
  cost?: number;
  combatHitsOn?: number;
  combatDieCount?: number;
  afbHitsOn?: number;
  afbDieCount?: number;
  bombardHitsOn?: number;
  bombardDieCount?: number;
  spaceCannonHitsOn?: number;
  spaceCannonDieCount?: number;
  sustainDamage?: boolean;
  canBeDirectHit?: boolean;
  planetaryShield?: boolean;
  deepSpaceCannon?: boolean;
  disablesPlanetaryShield?: boolean;
  isShip?: boolean;
  isGroundForce?: boolean;
  isStructure?: boolean;
  isMonument?: boolean;
  isPlanetOnly?: boolean;
  isSpaceOnly?: boolean;
  productionValue?: string | number;
  basicProduction?: string;
  ability?: string;
  imageURL?: string;
  bgDecalPath?: string;
  homebrewReplacesID?: string;
  fleetSupplyBonus?: number;
  eligiblePlanetTypes?: string[];
  ineligiblePlanetTypes?: string[];
  isUpgrade?: boolean;
  unlock?: string;
  notes?: string;
};

export type Token = {
  id: string;
  imagePath: string;
  spaceOrPlanet?: string;
  aliasList?: string[];
  source: string;
  attachmentID?: string;
  wormholes?: string[];
  isAnomaly?: boolean;
  isRift?: boolean;
  isNebula?: boolean;
  isScar?: boolean;
  isNova?: boolean;
  isAsteroids?: boolean;
  tokenPlanetName?: string;
  isPlanet?: boolean;
  scale?: number;
  placement?: "rim" | "center";
};

export type Tech = {
  alias: string;
  name: string;
  types: string[];
  source: string;
  text: string;
  imageURL?: string;
  requirements?: string;
  faction?: string;
  baseUpgrade?: string;
  initials?: string;
  shortName?: string;
  shrinkName?: boolean;
  homebrewReplacesID?: string;
  notes?: string;
  isUpgrade?: boolean;
};

export type Relic = {
  alias: string;
  name: string;
  text: string;
  imageURL?: string;
  source: string;
  flavourText?: string;
  shrinkName?: boolean;
  shortName?: string;
  homebrewReplacesID?: string;
  isFakeRelic?: boolean;
  actualSource?: string;
  notes?: string;
  flavorText?: string;
  automation?: string;
  automationNotes?: string;
};

export type FactionUnits = {
  [factionName: string]: EntityData[];
};

export type PlanetEntityData = {
  controlledBy: string | null;
  entities: FactionUnits;
  commodities: number | null;
  planetaryShield: boolean;
  exhausted?: boolean;
  resources: number | null;
  influence: number | null;
};

type PlanetData = {
  [planetName: string]: PlanetEntityData;
};

export type Leader = {
  id: string;
  type: string;
  tgCount: number;
  exhausted: boolean;
  locked: boolean;
  active: boolean;
};

export type LeaderData = {
  id: string;
  faction: string;
  type: string;
  name: string;
  title: string;
  abilityWindow: string;
  abilityText: string;
  unlockCondition: string;
  source: string;
  shortName?: string;
  abilityName?: string;
  shrinkName?: boolean;
  searchTags?: string[];
  homebrewReplacesID?: string;
  tfName?: string;
  tfShortName?: string;
  tfShrinkName?: boolean;
  tfTitle?: string;
  tfAbilityWindow?: string;
  tfAbilityText?: string;
  imageURL?: string;
  tfImageURL?: string;
  imageBackURL?: string;
  notes?: string;
  tfNotes?: string;
  flavourText?: string;
  flavorText?: string;
};

export type CapturedUnitsData = {
  [factionColor: string]: string[];
};

export type CapacityUsage = {
  total: number;
  used: number;
  ignored: number;
};

export type TileUnitData = {
  space: FactionUnits;
  planets: PlanetData;
  ccs: string[];
  anomaly: boolean;
  production: { [factionColor: string]: number };
  capacity?: {
    [factionColor: string]: CapacityUsage;
  };
  pds: {
    [factionName: string]: { count: number; expected: number };
  } | null;
};

export type LawInPlay = {
  id: string;
  name: string;
  uniqueId: number;
  type: string;
  target: string;
  text1: string;
  text2: string;
  mapText: string;
  electedInfo: string | null;
  electedFaction: string | null;
  electedType: string | null;
  controlTokens: string[];
  displaysElectedFaction: boolean;
};

export type StrategyCard = {
  initiative: number;
  name: string;
  id: string;
  picked: boolean;
  played: boolean;
  exhausted: boolean;
  tradeGoods: number;
  pickedByFaction: string | null;
};

export type CardPoolData = {
  secretObjectiveDeckSize: number;
  secretObjectiveFullDeckSize: number;
  secretObjectiveDeck: string[];
  secretObjectiveDiscard: string[];
  actionCardDeckSize: number;
  actionCardFullDeckSize: number;
  actionCardDiscardSize: number;
  actionCardPurgedSize: number;
  culturalExploreDeck: string[];
  culturalExploreDiscard: string[];
  industrialExploreDeck: string[];
  industrialExploreDiscard: string[];
  hazardousExploreDeck: string[];
  hazardousExploreDiscard: string[];
  frontierExploreDeck: string[];
  frontierExploreDiscard: string[];
  relicDeckSize: number;
  relicFullDeckSize: number;
  relicDeck: string[];
  relicDiscard: string[];
  agendaDeckSize: number;
  agendaFullDeckSize: number;
  agendaDiscardSize: number;
  technologyDeck: string[];
  /** Lists the bot actually sends; the *Size counts above are not in its payload. */
  actionCardDeck?: string[];
  actionCardDiscard?: string[];
  agendaDeck?: string[];
  agendaDiscard?: string[];
  culturalExploreFullDeckSize?: number;
  industrialExploreFullDeckSize?: number;
  hazardousExploreFullDeckSize?: number;
  frontierExploreFullDeckSize?: number;
  /** Twilight's Fall splice decks; absent outside TF and from bots that predate them. */
  abilitySpliceDeck?: string[];
  abilitySpliceFullDeckSize?: number;
  unitSpliceDeck?: string[];
  unitSpliceFullDeckSize?: number;
  genomeSpliceDeck?: string[];
  genomeSpliceFullDeckSize?: number;
  paradigmSpliceDeck?: string[];
  paradigmSpliceFullDeckSize?: number;
};

export type EntryType =
  | "PO_1"
  | "PO_2"
  | "SECRET"
  | "CUSTODIAN"
  | "IMPERIAL"
  | "CROWN"
  | "LATVINIA"
  | "SFTT"
  | "SHARD"
  | "STYX"
  | "AGENDA";

export type EntryState = "SCORED" | "QUALIFIES" | "POTENTIAL" | "UNSCORED";

export type ScoreBreakdownEntry = {
  type: EntryType;
  objectiveKey?: string;
  agendaKey?: string;
  description: string;
  state: EntryState;
  losable: boolean;
  currentProgress?: number;
  totalProgress?: number;
  pointValue: number;
  tombInPlay?: boolean;
  canDrawSecret?: boolean;
  /** Ways the player could still score this. */
  scoringOpportunities?: ScoringOpportunity[] | null;
  /** Whose Support for the Throne this is. */
  supportColor?: string | null;
};

export type ScoringOpportunity = "STATUS_PHASE" | "IMPERIAL" | "WINNU_HERO";

export type WebScoreBreakdown = {
  entries: ScoreBreakdownEntry[];
};

type Expedition = {
  completedBy: string | null;
};

export type Expeditions = {
  techSkip: Expedition;
  tradeGoods: Expedition;
  fiveRes: Expedition;
  fiveInf: Expedition;
  secret: Expedition;
  actionCards: Expedition;
};

export type BorderAnomalyInfo = {
  tile: string;
  direction: number;
  type: string; // e.g., "void_tether", "spatial_tear", etc.
};

export type PlayerDataResponse = {
  expeditions: Expeditions;
  ringCount: number;
  playerData: PlayerData[];
  tileUnitData: Record<string, TileUnitData>;
  tilePositions: string[];
  statTilePositions: Record<string, string[]>;
  lawsInPlay: LawInPlay[];
  strategyCards: StrategyCard[];
  strategyCardIdMap?: Record<number, string>; // Map of initiative -> strategy card ID
  vpsToWin: number;
  objectives: Objectives;
  cardPool: CardPoolData;
  versionSchema?: number;
  /** Language the game is played in, e.g. "en" or "ru". */
  language?: string;
  gameRound: number;
  gameName: string;
  gameCustomName?: string;
  tableTalkJumpLink?: string;
  actionsJumpLink?: string;
  scoreBreakdowns?: Record<string, WebScoreBreakdown>;
  borderAnomalies?: BorderAnomalyInfo[];
  /** Position -> 6x6 connection matrix for custom ("hl") hyperlane tiles. */
  customHyperlanes?: Record<string, string>;
  /** How one-way custom hyperlanes are drawn: DASHED, ARROWS, FADING or GATES. */
  customHyperlaneStyle?: string;
  isTwilightsFallMode?: boolean;
  gameState?: GameState;
  /** Increments whenever new game events are available; used to invalidate the events query without polling. */
  eventSequence?: number;
  /** Fog of War only: position -> memory label for systems the viewer cannot see right now. */
  fogTiles?: Record<string, string>;
  /** Fog of War only: whose eyes this document was built for. */
  fogView?: FogView;
};

export type FogSeat = {
  faction: string;
  color: string;
  userName: string;
};

export type FogView = {
  role: "player" | "gm";
  /** The seat the map is fogged for; null when a GM sees the whole game. */
  viewingAs: string | null;
  /** GM only: every seat the GM can view the map as. */
  seats?: FogSeat[];
};

type GameEventArchetype =
  | "TACTICAL_ACTION"
  | "TURN"
  | "CARD_PLAY_ACTION_CARD"
  | "CARD_PLAY_PROMISSORY_NOTE"
  | "CARD_PLAY_AGENT"
  | "CARD_PLAY_HERO"
  | "CARD_PLAY_RELIC"
  | "CARD_PLAY_TECH_EXHAUST"
  | "CARD_PLAY_BREAKTHROUGH"
  | "CARD_PLAY_ABILITY"
  | "TECH_RESEARCHED"
  | "SC_PLAYED"
  | "SC_PICKED"
  | "OBJECTIVE_SCORED"
  | "STATUS_SCORING"
  | "AGENDA_RESOLVED"
  | "TRANSACTION"
  | "PRODUCTION"
  | "MANUAL_COMMAND"
  | "PHASE_STARTED"
  | "ROUND_STARTED"
  | "GAME_STARTED"
  | "DRAFT_STARTED"
  | "DRAFT_PICK"
  | "DRAFT_ENDED"
  | "PUBLIC_OBJECTIVE_REVEALED"
  | "CONTROL_ESTABLISHED"
  | "COMBAT_ROLL"
  | "COMBAT_OUTCOME"
  | "INVASION_COMMITTED"
  | "CARD_CANCELED"
  | "CARD_DISCARDED"
  | "CARD_STOLEN"
  | "EXPLORE_RESOLVED"
  | "GAME_ENDED";

/** Structured sub-events embedded in TACTICAL_ACTION payloads (payload.subEvents). */
export type GameSubEvent =
  | {
      type: "COMBAT";
      kind: "space" | "ground";
      tile: string | null;
      planet: string | null;
      vsFaction: string;
    }
  | {
      type: "CONTROL_ESTABLISHED";
      planet: string;
      faction?: string | null;
      previousOwner?: string | null;
    }
  | {
      type: "ACTION_CARD_PLAYED";
      faction: string;
      cardId: string;
      cardName: string;
    }
  | {
      type: "LEADER_PLAYED";
      faction: string;
      leaderType: "AGENT" | "HERO";
      leaderId: string;
      target?: string | null;
    }
  | { type: "TECH_EXHAUSTED"; faction: string; techId: string }
  | {
      type: "OBJECTIVE_SCORED";
      faction: string;
      objectiveId: string;
      category: "PUBLIC" | "SECRET" | "CUSTODIAN" | (string & {});
    }
  | {
      type: "PRODUCTION";
      tile: string | null;
      units: Record<string, number> | null;
      cost: number | null;
      source?: string | null;
    }
  | {
      type: "RETREAT";
      faction: string;
      fromTile: string;
      fromHolder: string;
      toTile: string;
      toHolder: string;
      units: Record<string, StateCounts>;
    }
  | { type: "MANUAL_COMMAND"; user: string | null; command: string }
  | {
      type: "COMBAT_ROLL";
      kind: string;
      tile: string | null;
      planet: string | null;
      faction: string;
      vsFaction: string | null;
      hits: number;
      expectedHitsTimes10: number;
      units: Record<string, number>;
    }
  | {
      type: "COMBAT_OUTCOME";
      kind: "space" | "ground";
      tile: string | null;
      planet: string | null;
      winner: string | null;
      survivors: Record<string, Record<string, number>>;
    }
  | {
      type: "INVASION_COMMITTED";
      faction: string;
      tile: string;
      groundForces: Record<string, Record<string, number>>;
    }
  | {
      type: "CARD_CANCELED";
      faction: string | null;
      cardName: string;
      canceledBy: string;
      method: string;
    };

/**
 * Per-player snapshot row inside `GameEvent.playerState`, in this order:
 * [vp, tg, commodities, tacticalCC, fleetCC, strategicCC, strategyCards,
 * reactedStrategyCards, secondariesUsedThisRound, unlockedLeaders ("id:R|E|A"),
 * techs, exhaustedTechs, relics, fragments, actionCardCount,
 * unscoredSecretCount, promissoryNoteCount, passed (0|1), scoredObjectives].
 */
export type PlayerStateRow = [
  number,
  number,
  number,
  number,
  number,
  number,
  number[],
  number[],
  number[],
  string[],
  string[],
  string[],
  string[],
  string[],
  number,
  number,
  number,
  0 | 1,
  string[],
];

/**
 * JSON in `GameEvent.playerState`: only what changed since the previous
 * event that carried one. Absent keys mean "unchanged"; `players` holds only
 * the changed factions' rows.
 */
export type PlayerStateDelta = {
  v: number;
  speaker?: string | null;
  revealed?: string[];
  players?: Record<string, PlayerStateRow>;
};

export type GameEvent = {
  seq: number;
  archetype: GameEventArchetype | (string & {});
  round: number;
  phase: string;
  faction: string | null;
  timestamp: number;
  payload: Record<string, unknown>;
  mapState?: string | null;
  movementState?: string | null;
  /** A JSON-encoded `PlayerStateDelta`, present only when player state changed. */
  playerState?: string | null;
};

export type GamePhase =
  | "unknown"
  | "setup.draft"
  | "setup.players"
  | "strategy"
  | "action"
  | "status.scoring"
  | "status.homework"
  | "agenda.readyToFlip"
  | "agenda.whens"
  | "agenda.afters"
  | "agenda.voting"
  | "agenda.resolving"
  | "finished";

export type GameStateAgenda = {
  id: string;
  startVoteCounts: Record<string, number>;
  castVoteCounts: Record<string, number>;
  outcomeVoteCounts: Record<string, number>;
  resolvedOutcome: string | null;
};

export type GameStateCombat = {
  system: string | null;
  unitHolder: string | null;
  round: number | null;
  participantColors: string[];
};

export type GameState = {
  phase: GamePhase;
  activePlayer: string | null;
  turnStartedAt: number | null;
  winner: string | null;
  agenda: GameStateAgenda | null;
  activeSystem: string | null;
  activeCombat: GameStateCombat | null;
};

export type GameStateMessage = {
  type: "gameState";
  seq: number;
  timestamp: number;
  full: boolean;
  /** Deep-partial merge patch of the full web-data document (PlayerDataResponse); the whole document when full=true. */
  patch: unknown;
};

export type BreakthroughData = {
  breakthroughId: string;
  unlocked: boolean;
  exhausted: boolean;
  tradeGoodsStored: number;
};

export type PlotCard = {
  plotAlias?: string;
  identifier: number;
  factions: string[];
};

export type PlayerData = {
  /** Fog of War: a player the viewer cannot identify, known only by color. */
  fogHidden?: boolean;
  breakthrough?: BreakthroughData;
  plotCards?: PlotCard[];
  discordId: string;
  userName: string;
  faction: string;
  factionImage?: string;
  factionImageType?: string;

  color: string;
  displayName: string;
  isSpeaker: boolean;
  isTyrant: boolean;
  passed: boolean;
  eliminated: boolean;
  active: boolean;
  tacticalCC: number;
  fleetCC: number;
  strategicCC: number;
  ccReinf: number;
  tg: number;
  commodities: number;
  commoditiesTotal: number;
  crf: number;
  hrf: number;
  irf: number;
  urf: number;
  stasisInfantry: number;
  actualHits: number;
  expectedHitsTimes10: number;
  spaceArmyRes: number;
  groundArmyRes: number;
  spaceArmyHealth: number;
  groundArmyHealth: number;
  spaceArmyCombat: number;
  groundArmyCombat: number;

  // Pre-calculated planet economics
  resources: number;
  influence: number;
  totResources: number;
  totInfluence: number;
  optimalResources: number;
  optimalInfluence: number;
  flexValue: number;
  totOptimalResources: number;
  totOptimalInfluence: number;
  totFlexValue: number;

  unitsOwned: string[];
  followedSCs: number[];
  unfollowedSCs: number[];
  promissoryNotesInPlayArea: string[];
  customPromissoryNotes?: string[];
  techs: string[];
  exhaustedTechs: string[];
  factionTechs: string[];
  notResearchedFactionTechs: string[];
  planets: string[];
  exhaustedPlanets: string[];
  exhaustedPlanetAbilities: string[];
  fragments: string[];
  relics: string[];
  exhaustedRelics: string[];
  leaders: Leader[];
  leaderIDs: string[];
  secretsScored: Record<string, number>;
  knownUnscoredSecrets: Record<string, number>;
  numUnscoredSecrets: number;
  numScoreableSecrets: number;
  flexibleDisplayName: string;
  scs: number[];
  exhaustedSCs: number[];
  totalVps: number;
  neighbors: string[];
  debtTokens?: Record<string, number>;
  nombox?: CapturedUnitsData;
  abilities?: string[];
  decalId?: string;

  // card counts
  soCount: number;
  pnCount: number;
  acCount: number;

  // unit counts (to get reinforcements total)
  unitCounts: Record<
    string,
    {
      unitCap: number;
      deployedCount: number;
    }
  >;

  // ghost-specific properties
  sleeperTokensReinf?: number;
  ghostWormholesReinf?: string[];
  hasSeverTokenReinf?: boolean;
  breachTokensReinf?: number;
  galvanizeTokensReinf?: number;

  // mahact-specific properties
  mahactEdict?: string[];

  // nekro-specific properties (Thunder's Edge)
  valefarZTargets?: string[];

  // myko-mentori-specific properties (Divination omen dice results)
  omenDice?: number[];

  hasZeroToken?: boolean;
};

export type Planet = {
  id: string;
  tileId?: string | null;
  name: string;
  shortName?: string;
  shrinkName?: boolean;
  shortNamePNAttach?: string | null;
  shrinkNamePNAttach?: boolean | null;
  aliases: string[];
  positionInTile?: Point | null;
  resources: number;
  influence: number;
  factionHomeworld?: string | null;
  planetType?: PlanetType;
  planetTypes?: PlanetType[];
  cardImagePath?: string | null;
  techSpecialties?: string[] | null;
  legendaryAbilityName?: string | null;
  legendaryAbilityText?: string | null;
  legendaryAbilityFlavourText?: string | null;
  legendaryNotes?: string;
  radius?: number;
  planetLayout?: {
    unitHolderName: string;
    resourcesLocation: "TopRight" | "BottomLeft" | "TopLeft" | "BottomRight";
    centerPosition: Point;
    extraIcons?: number | null;
    planetRadius?: number | null;
  };
  contrastColor?: string;
  flavourText?: string | null;
  // Alternate spellings retained in the published planet catalog.
  flavorText?: string;
  flavortext?: string;
  source: string;
  spaceCannonDieCount?: number;
  spaceCannonHitsOn?: number;
  searchTags?: string[];
};

export type Objective = {
  key: string;
  name: string;
  pointValue: number;
  revealed: boolean;
  scoredFactions: string[];
  peekingFactions: string[];
  multiScoring: boolean;
  hasRedTape: boolean;
  progressThreshold: number;
  factionProgress: Record<string, number>;
};

export type Objectives = {
  stage1Objectives: Objective[];
  stage2Objectives: Objective[];
  customObjectives: Objective[];
  allObjectives: Objective[];
};

export type Agenda = {
  alias: string;
  name: string;
  type: string;
  target: string;
  text1: string;
  text2?: string;
  category?: string;
  categoryDescription?: string;
  source:
    | "pok"
    | "base"
    | "absol"
    | "mahact"
    | "ignis_aurora"
    | "byz_agendas"
    | "voices_of_the_council"
    | "little_omega"
    | "miltymod"
    | "project_pi"
    | "sigma"
    | "omega_phase"
    | "riftset"
    | "blue_reverie"
    | "twilights_fall"
    | "black_spectrum"
    | "monuments"
    | "theodisi"
    | "tk_destroyer_cup";
  forEmoji?: string;
  againstEmoji?: string;
  mapText?: string;
  notes?: string;
};

/** Translated fields by component id. */
export type ComponentTranslations = Record<string, Record<string, string>>;

/** One language's names and rules texts, generated from the bot's data. */
export type GameTranslations = {
  /** Keyed by the bot's data folder, e.g. "technologies". */
  components: Record<string, ComponentTranslations>;
  /** File names, without extension, of tiles drawn with translated names. */
  tileImages: string[];
  /** File names in the CDN's "tokens" folder redrawn with translated words. */
  tokenImages?: string[];
  /** File names in the CDN's "general" folder redrawn with translated words. */
  generalImages?: string[];
};

export type Ability = {
  id: string;
  name: string;
  faction: string;
  window?: string;
  windowEffect?: string;
  permanentEffect?: string;
  source: string;
  shortName?: string;
  shrinkName?: boolean;
  imageURL?: string;
  homebrewReplacesID?: string;
  notes?: string;
};

export type PromissoryNote = {
  alias: string;
  name: string;
  color?: string;
  faction?: string;
  playArea: boolean;
  playImmediately?: boolean;
  source: string;
  text: string;
  shortName?: string;
  shrinkName?: boolean;
  attachment?: string | boolean;
  homebrewReplacesID?: string;
  notes?: string;
};

/** How fully the bot automates a card. */
type Automation = "FULL" | "PARTIAL" | "MANUAL";

type ObjectiveDefinition = {
  alias: string;
  name: string;
  phase: string;
  text: string;
  points: number;
  source: string;
  homebrewReplacesID?: string;
  automation?: Automation;
  automationNotes?: string;
  notes?: string;
};

export type SecretObjective = ObjectiveDefinition;

export type PublicObjective = ObjectiveDefinition;

export type Color = {
  alias: string;
  name: string;
  displayName?: string;
  aliases: string[];
  textColor: string;
  primaryColor?: RGBColor;
  secondaryColor?: RGBColor;
  primaryColorRef?: string;
  secondaryColorRef?: string;
  hue?: string;
};

export type Exploration = {
  id: string;
  type?: string;
  resolution?: string;
  attachmentId?: string;
  flavorText?: string;
  name: string;
  text: string;
  source: string;
  automation?: Automation;
  automationNotes?: string;
  notes?: string;
};

export type AttachmentData = {
  id: string;
  name?: string;
  imagePath: string;
  techSpeciality?: string[];
  resourcesModifier?: number;
  influenceModifier?: number;
  token?: string;
  isLegendary?: boolean;
  isFakeAttachment?: boolean;
  planetTypes?: string[];
  spaceCannonHitsOn?: number;
  spaceCannonDieCount?: number;
  source: string;
};

export type ActionCard = {
  alias: string;
  name: string;
  phase: string;
  window: string;
  text: string;
  automationID?: string;
  automation?: Automation;
  automationNotes?: string;
  actual_source?: string;
  actualSource?: string;
  playTiming?: "AGENDA_WHEN" | "AGENDA_AFTER";
  affectedByWildWildGalaxy?: boolean;
  wildWildWindow?: string;
  wildWildText?: string;
  flavorText?: string;
  source: string;
  notes?: string;
};

export type StrategyCardDefinition = {
  id: string;
  initiative: number;
  name: string;
  primaryTexts: string[];
  secondaryTexts: string[];
  imageFileName?: string;
  colourHexCode?: string;
  source: string;
  imageURL: string;
};
