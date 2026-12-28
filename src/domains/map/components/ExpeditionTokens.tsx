import { useFactionColors } from "@/hooks/useFactionColors";
import { getColorAlias } from "@/entities/lookup/colors";
import type { Expedition } from "@/entities/data/types";
import { ControlToken } from "@/shared/ui/ControlToken";

type ThunderEdgeExpeditionKey =
  | "techSkip"
  | "tradeGoods"
  | "fiveRes"
  | "fiveInf"
  | "secret"
  | "actionCards";

type ExpeditionPosition = {
  key: ThunderEdgeExpeditionKey;
  offsetX: number;
  offsetY: number;
};

const CENTER_X = 90;
const CENTER_Y = 90;
const RADIUS = 90;

function calculatePosition(angleDegrees: number) {
  const angleRadians = (angleDegrees * Math.PI) / 180;
  return {
    offsetX: CENTER_X + RADIUS * Math.cos(angleRadians),
    offsetY: CENTER_Y - RADIUS * Math.sin(angleRadians),
  };
}

const EXPEDITION_POSITIONS: ExpeditionPosition[] = [
  { key: "actionCards", ...calculatePosition(30) }, // 2 o'clock
  { key: "fiveInf", ...calculatePosition(-30) }, // 4 o'clock
  { key: "secret", ...calculatePosition(-90) }, // 6 o'clock
  { key: "techSkip", ...calculatePosition(-150) }, // 8 o'clock
  { key: "tradeGoods", ...calculatePosition(150) }, // 10 o'clock
  { key: "fiveRes", ...calculatePosition(90) }, // 12 o'clock
];

const THUNDER_EDGE_EXPEDITION_INDEX: Record<ThunderEdgeExpeditionKey, number> = {
  techSkip: 0,
  tradeGoods: 1,
  fiveRes: 2,
  fiveInf: 3,
  secret: 4,
  actionCards: 5,
};

type Props = {
  expeditionsImageLeft: number;
  expeditionsImageTop: number;
  expeditions: Expedition[];
};

export function ExpeditionTokens({
  expeditionsImageLeft,
  expeditionsImageTop,
  expeditions,
}: Props) {
  const factionColorMap = useFactionColors();

  return (
    <>
      {EXPEDITION_POSITIONS.map(({ key, offsetX, offsetY }) => {
        const expedition = expeditions[THUNDER_EDGE_EXPEDITION_INDEX[key]];
        if (!expedition?.completedBy) return null;

        const faction = factionColorMap[expedition.completedBy];
        if (!faction) return null;
        const colorAlias = getColorAlias(faction.color);

        return (
          <ControlToken
            key={key}
            colorAlias={colorAlias}
            faction={faction.faction}
            style={{
              position: "absolute",
              left: `${expeditionsImageLeft + offsetX}px`,
              top: `${expeditionsImageTop + offsetY}px`,
              transform: "translate(25%, 50%) rotate(90deg)",
              zIndex: 100,
            }}
          />
        );
      })}
    </>
  );
}

type PlanetExpeditionTokensProps = {
  expeditions: Expedition[];
  imageLeft: number;
  imageTop: number;
};

const PLANET_EXPEDITION_IMAGE_SCALE = 0.75;

const PLANET_EXPEDITION_TOKEN_SLOTS = [
  { x: 150, y: 40, rotation: 0 },
  { x: 85, y: 205, rotation: 130 },
  { x: 215, y: 205, rotation: -130 },
];

export function PlanetExpeditionTokens({
  expeditions,
  imageLeft,
  imageTop,
}: PlanetExpeditionTokensProps) {
  const factionColorMap = useFactionColors();

  return (
    <>
      {PLANET_EXPEDITION_TOKEN_SLOTS.map(({ x, y, rotation }, index) => {
        const expedition = expeditions[index];
        if (!expedition?.completedBy) return null;

        const faction = factionColorMap[expedition.completedBy];
        if (!faction) return null;

        return (
          <ControlToken
            key={`${index}-${expedition.completedBy}`}
            colorAlias={getColorAlias(faction.color)}
            faction={faction.faction}
            style={{
              position: "absolute",
              left: `${imageLeft + x * PLANET_EXPEDITION_IMAGE_SCALE}px`,
              top: `${imageTop + y * PLANET_EXPEDITION_IMAGE_SCALE}px`,
              transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${PLANET_EXPEDITION_IMAGE_SCALE})`,
              transformOrigin: "center",
              zIndex: 100,
            }}
          />
        );
      })}
    </>
  );
}
