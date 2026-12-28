import { cdnImage } from "@/entities/data/cdnImage";
<<<<<<< Updated upstream
import { getTranslatedImagePath } from "@/entities/lookup/translatedImages";
import { t } from "@/i18n";
import { ExpeditionTokens } from "./ExpeditionTokens";
=======
import { ExpeditionTokens, PlanetExpeditionTokens } from "./ExpeditionTokens";
>>>>>>> Stashed changes
import { useGameData } from "@/state/useGameContext";

const PLANET_EXPEDITION_LAYOUT: Record<
  string,
  { offsetX: number; offsetY: number }
> = {
  minerva: { offsetX: 0, offsetY: 0 },
  apollo: { offsetX: 225, offsetY: 0 },
  terminus: { offsetX: 112, offsetY: 225 },
};

const PLANET_EXPEDITION_IMAGE_SIZE = 225;

type Props = {
  contentSize: {
    width: number;
    height: number;
  };
};

export function ExpeditionLayer({ contentSize }: Props) {
  const gameData = useGameData();
  const planetExpeditions = gameData?.planetExpeditions;

  if (!planetExpeditions?.length) return null;

  const expeditionsToShow = planetExpeditions.filter(({ planetId, expeditions }) => {
    if (gameData.planetIdToPlanetTile[planetId]) return false;
    return (
      planetId !== "thundersedge" ||
      expeditions.some((expedition) => expedition.completedBy == null)
    );
  });

  if (expeditionsToShow.length === 0) return null;

  const left = 100;
  const planetTop = contentSize.height - 500;
  const thunderEdgeTop = contentSize.height - 400;

  return (
    <>
<<<<<<< Updated upstream
      <img
        src={cdnImage(getTranslatedImagePath("/general/Expeditions.png"))}
        alt={t("Expeditions")}
        style={{ position: "absolute", left, top, zIndex: 50 }}
      />
      <ExpeditionTokens expeditionsImageLeft={left} expeditionsImageTop={top} />
=======
      {expeditionsToShow.map(({ planetId, expeditions }) => {
        const layout = PLANET_EXPEDITION_LAYOUT[planetId];
        if (planetId !== "thundersedge" && !layout) return null;

        const imageLeft = left + (layout?.offsetX ?? 0);
        const isThunderEdge = planetId === "thundersedge";
        const imageTop =
          (isThunderEdge ? thunderEdgeTop : planetTop) +
          (layout?.offsetY ?? 0);

        return (
          <div key={planetId}>
            <img
              src={cdnImage(
                isThunderEdge
                  ? "/general/Expeditions.png"
                  : `/general/theodisi_${planetId}_expeditions.png`,
              )}
              alt={`${planetId} expeditions`}
              style={{
                position: "absolute",
                left: `${imageLeft}px`,
                top: `${imageTop}px`,
                width: isThunderEdge ? undefined : PLANET_EXPEDITION_IMAGE_SIZE,
                zIndex: 50,
              }}
            />
            {isThunderEdge ? (
              <ExpeditionTokens
                expeditionsImageLeft={imageLeft}
                expeditionsImageTop={imageTop}
                expeditions={expeditions}
              />
            ) : (
              <PlanetExpeditionTokens
                expeditions={expeditions}
                imageLeft={imageLeft}
                imageTop={imageTop}
              />
            )}
          </div>
        );
      })}
>>>>>>> Stashed changes
    </>
  );
}
