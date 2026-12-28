import { useFactionColors } from "@/hooks/useFactionColors";
import { getColorAlias } from "@/entities/lookup/colors";
import type { Expedition } from "@/entities/data/types";
import { ControlToken } from "@/shared/ui/ControlToken";

type TokenPosition = {
  left: number;
  top: number;
  transform: string;
  transformOrigin?: string;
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

const THUNDER_EDGE_EXPEDITION_POSITIONS = [
  calculatePosition(-150),
  calculatePosition(150),
  calculatePosition(90),
  calculatePosition(-30),
  calculatePosition(-90),
  calculatePosition(30),
];

type Props = {
  planetId: string;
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
  planetId,
  expeditions,
  imageLeft,
  imageTop,
}: Props) {
  const factionColorMap = useFactionColors();

  const tokenPositions: TokenPosition[] =
    planetId === "thundersedge"
      ? THUNDER_EDGE_EXPEDITION_POSITIONS.map(({ offsetX, offsetY }) => ({
          left: imageLeft + offsetX,
          top: imageTop + offsetY,
          transform: "translate(25%, 50%) rotate(90deg)",
        }))
      : PLANET_EXPEDITION_TOKEN_SLOTS.map(({ x, y, rotation }) => ({
          left: imageLeft + x * PLANET_EXPEDITION_IMAGE_SCALE,
          top: imageTop + y * PLANET_EXPEDITION_IMAGE_SCALE,
          transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${PLANET_EXPEDITION_IMAGE_SCALE})`,
          transformOrigin: "center",
        }));

  return (
    <>
      {expeditions.map((expedition, index) => {
        const position = tokenPositions[index];
        if (!position || !expedition.completedBy) return null;

        const faction = factionColorMap[expedition.completedBy];
        if (!faction) return null;

        return (
          <ControlToken
            key={`${planetId}-${index}-${expedition.completedBy}`}
            colorAlias={getColorAlias(faction.color)}
            faction={faction.faction}
            style={{
              position: "absolute",
              left: `${position.left}px`,
              top: `${position.top}px`,
              transform: position.transform,
              transformOrigin: position.transformOrigin,
              zIndex: 100,
            }}
          />
        );
      })}
    </>
  );
}
