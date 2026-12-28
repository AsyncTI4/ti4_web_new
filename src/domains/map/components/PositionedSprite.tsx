import type { CSSProperties } from "react";
import { cdnImage } from "@/entities/data/cdnImage";
import { getTranslatedImagePath } from "@/entities/lookup/translatedImages";
import { TokenSprite } from "@/shared/ui/Token/components/TokenSprite";
import type { TokenSprite as TokenSpriteData } from "@/shared/ui/Token/tokenSprites";

type Props = {
  sprite: TokenSpriteData | undefined;
  imagePath: string;
  alt: string;
  style: CSSProperties;
};

/**
 * Renders a token-sheet sprite when one exists, else the standalone image.
 * The sheets are English, so an image with translated words always stands alone.
 */
export function PositionedSprite({ sprite, imagePath, alt, style }: Props) {
  const shownPath = getTranslatedImagePath(imagePath);
  if (sprite && shownPath === imagePath) {
    return <TokenSprite sprite={sprite} alt={alt} style={style} />;
  }
  return <img src={cdnImage(shownPath)} alt={alt} style={style} />;
}
