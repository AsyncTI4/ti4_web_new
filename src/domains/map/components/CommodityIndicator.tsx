import { DEFAULT_PLANET_RADIUS } from "@/entities/positioning";
import { t } from "@/i18n";
import classes from "./CommodityIndicator.module.css";

type Props = {
  commodityCount: number;
  x: number;
  y: number;
};

export const CommodityIndicator = ({ commodityCount, x, y }: Props) => {
  // Bottom right of the planet circle, 45° from center.
  const angle = Math.PI / 4;
  const offsetX = DEFAULT_PLANET_RADIUS * Math.cos(angle);
  const offsetY = DEFAULT_PLANET_RADIUS * Math.sin(angle);

  return (
    <div
      className={classes.commodityIndicator}
      style={{
        left: `${x + offsetX}px`,
        top: `${y + offsetY}px`,
      }}
    >
      <img
        src="/comms.png"
        alt={t("Commodities")}
        className={classes.commodityIcon}
      />
      <div className={classes.commodityCount}>{commodityCount}</div>
    </div>
  );
};
