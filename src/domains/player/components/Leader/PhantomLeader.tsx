import { t } from "@/i18n";
import { getLeaderTypeName } from "@/i18n/leaderTypes";
import styles from "./PhantomLeader.module.css";
import { RankChevrons } from "./RankChevrons";

type Props = {
  type: "agent" | "commander" | "hero";
  /** Accepted for API parity; every dossier row is 44px. */
  withPortrait?: boolean;
};

/** A leader slot with nobody in it — in practice a purged hero. Crossed out and
 * labelled, so it can't be mistaken for a locked leader. */
export function PhantomLeader({ type }: Props) {
  const leader = getLeaderTypeName(type);
  return (
    <div className={styles.plate} title={t("{leader} purged", { leader })}>
      <span className={styles.well} />
      <span className={styles.role}>{t("{leader} · purged", { leader })}</span>
      <span className={styles.corner}>
        <RankChevrons type={type} />
      </span>
    </div>
  );
}
