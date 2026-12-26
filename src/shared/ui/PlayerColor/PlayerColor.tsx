import cx from "clsx";
import {
  findColorData,
  getColorValues,
  getPrimaryColorCSS,
} from "@/entities/lookup/colors";
import { getColorName } from "@/i18n/colorNames";
import styles from "./PlayerColor.module.css";

type Props = {
  color: string;
  size?: "xs" | "sm";
};

/* Split player colors (e.g. vapourwave) render as a hard diagonal */
function getSwatchBackground(color: string) {
  const primary = getPrimaryColorCSS(color);
  const colorData = findColorData(color);
  const secondaryValues = getColorValues(
    colorData?.secondaryColorRef,
    colorData?.secondaryColor,
  );

  if (!secondaryValues) return primary;

  const { red, green, blue } = secondaryValues;
  return `linear-gradient(135deg, ${primary} 0 50%, rgb(${red}, ${green}, ${blue}) 50% 100%)`;
}

/* Standalone pip for contexts that pair the swatch with their own text */
export function PlayerColorSwatch({ color }: { color: string }) {
  return (
    <span
      className={styles.root}
      title={color}
      style={
        {
          "--player-swatch-bg": getSwatchBackground(color),
        } as React.CSSProperties
      }
    >
      <span className={styles.swatch} />
    </span>
  );
}

export function PlayerColor({ color, size = "sm" }: Props) {
  const swatchBackground = getSwatchBackground(color);
  const labelColor = `color-mix(in oklab, ${getPrimaryColorCSS(color)} 55%, white)`;

  return (
    <span
      className={cx(styles.root, size === "sm" && styles.sm)}
      title={color}
      style={{ "--player-swatch-bg": swatchBackground } as React.CSSProperties}
    >
      <span className={styles.swatch} />
      <span className={styles.label} style={{ color: labelColor }}>
        {getColorName(color)}
      </span>
    </span>
  );
}
