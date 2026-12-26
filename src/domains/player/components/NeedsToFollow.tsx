import type { CSSProperties } from "react";
import { SC_COLORS, SC_NAMES } from "@/entities/data/strategyCardColors";
import { getStrategyCardByInitiative } from "@/entities/lookup/strategyCards";
import { isTranslated } from "@/i18n/englishGameData";
import { t } from "@/i18n";
import styles from "./RailParts.module.css";

function getStrategyCardName(initiative: number) {
  const card = getStrategyCardByInitiative(initiative);
  if (card && isTranslated(card)) return card.name;
  return SC_NAMES[initiative] ?? String(initiative);
}

type Props = {
  values: number[];
};

/** Strategy cards this player still owes a follow on, in each card's colour. */
export function NeedsToFollow({ values }: Props) {
  if (values.length === 0) return null;

  return (
    <span className={styles.follow}>
      <span className={styles.lbl}>{t("Needs to follow")}</span>
      {values.map((scNumber) => (
        <span
          key={scNumber}
          className={styles.scn}
          title={getStrategyCardName(scNumber)}
          style={
            { "--scc": `var(--gd-${SC_COLORS[scNumber] ?? "gray"})` } as CSSProperties
          }
        >
          {scNumber}
        </span>
      ))}
    </span>
  );
}
