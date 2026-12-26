import { cdnImage } from "@/entities/data/cdnImage";
import { getTokenImagePath } from "@/entities/lookup/tokens";
import { t } from "@/i18n";
import {
  type TokenDescriptor,
  StackedTokenStrip,
} from "./StackedTokenStrip";

type Props = {
  wormholeIds: string[];
};

export function GhostWormholeTokens({ wormholeIds }: Props) {
  const tokens = wormholeIds.reduce<TokenDescriptor[]>((acc, wormholeId, index) => {
    const tokenPath = getTokenImagePath(wormholeId);
    if (!tokenPath) return acc;
    acc.push({
      key: `${wormholeId}-${index}`,
      src: cdnImage(tokenPath),
      alt: t("{wormholeId} Token", { wormholeId }),
    });
    return acc;
  }, []);

  if (tokens.length === 0) return null;

  return <StackedTokenStrip tokens={tokens} />;
}
