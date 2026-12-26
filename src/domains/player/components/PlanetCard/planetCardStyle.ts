import { cdnImage } from "@/entities/data/cdnImage";
import type { TilePlanet } from "@/entities/game/types";
import type { Planet } from "@/entities/data/types";
import { getPlanetTraitIconSrc, type PlanetTrait } from "@/entities/game/planetTraits";
import type { AttachmentModifiers } from "@/entities/game/planets";
import { inEnglish } from "@/i18n/englishGameData";
import { TECH_SKIP_IMAGES, type TechType } from "@/shared/ui/TechSkipIcon";

const VALID_CSS_TYPES = new Set([
  "cultural",
  "hazardous",
  "industrial",
  "faction",
  "mr",
  "ocean",
]);

const STACKED_ICON_SIZE = 16;
const STACKED_ICON_GAP = 1;
const STACKED_ICON_PADDING = 1;

export function isOceanicPlanet(planetId: string, planetData: Planet): boolean {
  const { name, shortName } = inEnglish(planetData);
  return planetId.startsWith("ocean") || (shortName ?? name) === "Deep Abyss";
}

export function planetCssType(
  isOceanic: boolean,
  traits: PlanetTrait[],
): string {
  if (isOceanic) return "ocean";
  return traits.length === 1 ? traits[0] : "default";
}

/** Tech specialty icons, printed and gained from attachments. */
export function createIconSources(
  planetData: Planet,
  attachmentModifiers: AttachmentModifiers,
): string[] {
  return [
    ...(planetData.techSpecialties || []),
    ...attachmentModifiers.techSpecialties,
  ].flatMap((specialty) => {
    const src = TECH_SKIP_IMAGES[specialty.toLowerCase() as TechType];
    return src ? [src] : [];
  });
}

/** Server-computed values (e.g. Triad) win over the client-side sum. */
export function calculateFinalValues(
  planetData: Planet,
  attachmentModifiers: AttachmentModifiers,
  planetTile?: TilePlanet,
) {
  if (planetTile?.resources != null && planetTile?.influence != null) {
    return {
      finalResources: planetTile.resources,
      finalInfluence: planetTile.influence,
    };
  }

  return {
    finalResources: planetData.resources + attachmentModifiers.resources,
    finalInfluence: planetData.influence + attachmentModifiers.influence,
  };
}

export function getCSSVariables(planetType: string): React.CSSProperties {
  const typeKey = planetType.toLowerCase() || "default";
  const finalType = VALID_CSS_TYPES.has(typeKey) ? typeKey : "default";

  return {
    "--planet-background": `var(--${finalType}-background)`,
    "--planet-border": `var(--${finalType}-border)`,
  } as React.CSSProperties;
}

export function getPlanetIconSrc(
  planetData: Planet,
  finalTraits: PlanetTrait[],
): string | null {
  if (planetData.planetType === "FACTION" && planetData.factionHomeworld) {
    return cdnImage(`/factions/${planetData.factionHomeworld}.png`);
  }
  if (finalTraits.length === 0) return null;
  return getPlanetTraitIconSrc(finalTraits);
}

export function getPlanetIconStyle(
  src: string | null,
): React.CSSProperties | undefined {
  if (!src) return undefined;
  return { "--planet-icon-image": `url("${src}")` } as React.CSSProperties;
}

/** Stacks every icon vertically as layered backgrounds of a single element. */
export function getStackedIconStyle(
  iconSources: string[],
): React.CSSProperties {
  const count = iconSources.length;
  return {
    width: `${STACKED_ICON_SIZE + STACKED_ICON_PADDING * 2}px`,
    height: `${
      STACKED_ICON_PADDING * 2 +
      count * STACKED_ICON_SIZE +
      Math.max(0, count - 1) * STACKED_ICON_GAP
    }px`,
    backgroundImage: iconSources.map((src) => `url("${src}")`).join(", "),
    backgroundPosition: iconSources
      .map(
        (_, index) =>
          `center ${STACKED_ICON_PADDING + index * (STACKED_ICON_SIZE + STACKED_ICON_GAP)}px`,
      )
      .join(", "),
    backgroundSize: iconSources
      .map(() => `${STACKED_ICON_SIZE}px ${STACKED_ICON_SIZE}px`)
      .join(", "),
    backgroundRepeat: iconSources.map(() => "no-repeat").join(", "),
  };
}
