import cx from "clsx";
import { cdnImage } from "@/entities/data/cdnImage";
import { t } from "@/i18n";
import { countFragments } from "@/i18n/fragmentNames";
import styles from "./FragmentStack.module.css";

type FragmentType = "crf" | "hrf" | "irf" | "urf";

type Props = {
  count: number;
  type: FragmentType;
};

/** Three of a kind buys a relic. */
const RELIC_EXCHANGE_COUNT = 3;

/**
 * One kind of relic fragment, the sprites overlapping. At three of a kind the
 * stack seats itself in a relic-gold cradle with the count stamped on it.
 */
export function FragmentStack({ count, type }: Props) {
  if (count === 0) return null;

  const relicReady = count >= RELIC_EXCHANGE_COUNT;
  const fragments = countFragments(count, type);
  const src = cdnImage(`/player_area/pa_fragment_${type}.png`);

  return (
    <span
      className={cx(styles.stack, relicReady && styles.ready)}
      data-ready={relicReady ? count : undefined}
      title={
        relicReady
          ? t("{fragments} — enough to purge for a relic", { fragments })
          : fragments
      }
    >
      {Array.from({ length: count }, (_, index) => (
        <img key={index} src={src} alt="" loading="lazy" />
      ))}
    </span>
  );
}
