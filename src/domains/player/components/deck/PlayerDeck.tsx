import { useMemo } from "react";
import type { PlayerData } from "@/entities/data/types";
import { getFactionImage } from "@/entities/lookup/factions";
import { partitionGenericTechs } from "@/entities/lookup/tech";
import { getGameObjectiveColumnCount } from "@/domains/player/components/PlayerCardShared/ObjectivesRack";
import { getTechGridMobileColumnCount } from "@/domains/player/components/Tech/TechGridMobile";
import { t } from "@/i18n";
import { PlayerDeckRow } from "./PlayerDeckRow";
import { LANES, getLaneLeader, type Lane } from "./deckLanes";
import styles from "./PlayerDeck.module.css";

type Props = {
  players: PlayerData[];
  vpsToWin: number;
};

/** A lane's engraved name, with the seat that leads it and by how much. */
function LaneHeader({ lane, players }: { lane: Lane; players: PlayerData[] }) {
  if (!lane.name) return null;
  const leader = lane.key === "seat" ? undefined : getLaneLeader(lane, players);
  const leaderIcon = leader
    ? getFactionImage(
        leader.player.faction,
        leader.player.factionImage,
        leader.player.factionImageType,
      )
    : undefined;

  return (
    <div
      className={lane.key === "seat" ? `${styles.lh} ${styles.lhSeat}` : styles.lh}
      style={{ gridColumn: lane.column }}
    >
      <span className={styles.lhLabel}>{lane.name && t(lane.name)}</span>
      {leader && (
        <span
          className={styles.lhLead}
          title={t("{player} leads in {lane} · {value}", {
            player: leader.player.userName,
            lane: t(lane.leadLabel ?? "").toLowerCase(),
            value: Math.floor(leader.value),
          })}
        >
          {leaderIcon && <img src={leaderIcon} alt="" />}
          {Math.floor(leader.value)}
        </span>
      )}
    </div>
  );
}

/**
 * The player deck under the board: every seat is a row of one shared lane
 * grid, so stores, leaders, holdings, tech, units, economy and planets sit at
 * the same x for every player and each lane is as wide as its widest seat.
 */
export function PlayerDeck({ players, vpsToWin }: Props) {
  const objectiveColumns = useMemo(() => getGameObjectiveColumnCount(players), [players]);
  const techColumns = useMemo(
    () =>
      Math.max(
        1,
        ...players.map((player) =>
          getTechGridMobileColumnCount(partitionGenericTechs(player.techs ?? []).standardTechs),
        ),
      ),
    [players],
  );
  const hasBreakthroughs = useMemo(
    () => players.some((player) => player.breakthrough?.breakthroughId),
    [players],
  );

  return (
    <section className={styles.wrap} aria-label={t("Player areas")}>
      <div className={styles.deckbar}>
        <span className={styles.deckTitle}>{t("Player areas")}</span>
      </div>
      <div className={styles.deck}>
        <div className={styles.ruler}>
          {LANES.map((lane) => (
            <LaneHeader key={lane.key} lane={lane} players={players} />
          ))}
        </div>
        {players.map((player) => (
          <PlayerDeckRow
            key={player.color}
            player={player}
            objectiveColumns={objectiveColumns}
            techColumns={techColumns}
            hasBreakthroughs={hasBreakthroughs}
            vpsToWin={vpsToWin}
          />
        ))}
      </div>
    </section>
  );
}
