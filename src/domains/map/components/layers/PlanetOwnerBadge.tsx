import { useFactionTokenImage } from "@/hooks/useFactionTokenImage";
import { t } from "@/i18n";
import classes from "./PlanetOwnerBadge.module.css";

type Props = {
  faction: string;
  x: number;
  y: number;
};

export function PlanetOwnerBadge({ faction, x, y }: Props) {
  const factionIcon = useFactionTokenImage(faction);
  if (!factionIcon) return null;

  return (
    <span
      title={t("{faction} controls this planet", { faction })}
      className={classes.badge}
      style={{ left: x + 40, top: y + 36 }}
    >
      <img src={factionIcon} alt={t("{faction} faction", { faction })} className={classes.icon} />
    </span>
  );
}
