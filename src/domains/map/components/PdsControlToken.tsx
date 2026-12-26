import type { CSSProperties } from "react";
import { cdnImage } from "@/entities/data/cdnImage";
import { useFactionTokenImage } from "@/hooks/useFactionTokenImage";
import { t } from "@/i18n";
import styles from "./PdsControlToken.module.css";

type PdsControlTokenProps = {
  colorAlias: string;
  faction: string;
  count: number;
  expected: number;
  style?: CSSProperties;
};

export const PdsControlToken = ({
  colorAlias,
  faction,
  count,
  expected,
  style,
}: PdsControlTokenProps) => {
  const factionUrl = useFactionTokenImage(faction);

  return (
    <div style={style}>
      <div className={styles.container}>
        <img
          src={cdnImage(`/command_token/control_${colorAlias}.png`)}
          alt={t("{faction} control token", { faction })}
          className={styles.controlTokenImage}
        />
        {faction && (
          <img
            src={factionUrl}
            alt={t("{faction} faction", { faction })}
            className={styles.factionIcon}
          />
        )}
        <div className={styles.pdsOverlay}>
          <div className={styles.pdsCount}>{t("{count} PDS", { count })}</div>
          <div className={styles.pdsHits}>{t("{expected} hits", { expected })}</div>
        </div>
      </div>
    </div>
  );
};
