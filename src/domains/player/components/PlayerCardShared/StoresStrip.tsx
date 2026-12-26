import type { PlayerData } from "@/entities/data/types";
import { cdnImage } from "@/entities/data/cdnImage";
import { ACTION_CARD_BACK } from "@/entities/data/uiImages";
import { FragmentsPool } from "@/domains/player/components/FragmentsPool";
import { DebtTokens } from "@/domains/player/components/DebtTokens";
import { t, tn } from "@/i18n";
import styles from "./StoresStrip.module.css";

type Props = {
  tg?: number | null;
  commodities?: number | null;
  commoditiesTotal?: number | null;
  acCount: number;
  pnCount: number;
  fragments: string[];
  debtTokens?: PlayerData["debtTokens"];
  tacticalCC: number;
  fleetCC: number;
  strategicCC: number;
  showCommandTokens?: boolean;
};

/** Stores as one row of keyed readouts, for the narrow Panels dossier. */
export function StoresStrip({
  tg,
  commodities,
  commoditiesTotal,
  acCount,
  pnCount,
  fragments,
  debtTokens,
  tacticalCC,
  fleetCC,
  strategicCC,
  showCommandTokens = true,
}: Props) {
  const tradeGoods = tg ?? 0;
  const comms = commodities ?? 0;

  return (
    <div className={styles.strip}>
      <span className={`${styles.sx} ${styles.tg}`} title={tn(tradeGoods, "{count} trade good", "{count} trade goods")}>
        <img src="/tg.png" alt="" />
        <b className={tradeGoods === 0 ? styles.zero : undefined}>{tradeGoods}</b>
      </span>
      <span className={styles.sx} title={t("{comms} of {commoditiesTotal} commodities", { comms, commoditiesTotal: commoditiesTotal ?? 0 })}>
        <img src="/comms.png" alt="" />
        <b className={comms === 0 ? styles.zero : undefined}>
          {comms}
          <i>/{commoditiesTotal ?? 0}</i>
        </b>
      </span>
      <span className={`${styles.sx} ${styles.card}`} title={tn(acCount, "{count} action card", "{count} action cards")}>
        <img src={ACTION_CARD_BACK} alt="" />
        <b>{acCount}</b>
      </span>
      <span className={`${styles.sx} ${styles.card}`} title={tn(pnCount, "{count} promissory note", "{count} promissory notes")}>
        <img src={cdnImage("/player_area/pa_cardbacks_pn.png")} alt="" />
        <b>{pnCount}</b>
      </span>
      {showCommandTokens && (
        <span
          className={`${styles.sx} ${styles.cc}`}
          title={t("{tactic} tactic · {fleet} fleet · {strategy} strategy", {
            tactic: tacticalCC,
            fleet: fleetCC,
            strategy: strategicCC,
          })}
        >
          {tacticalCC}
          <em>{t("T")}</em>
          {fleetCC}
          <em>{t("F")}</em>
          {strategicCC}
          <em>{t("S")}</em>
        </span>
      )}
      <FragmentsPool fragments={fragments} />
      {debtTokens && <DebtTokens debts={debtTokens} compact />}
    </div>
  );
}
