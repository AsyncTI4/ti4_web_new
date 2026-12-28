import { IconCalculator, IconSword, IconX } from "@tabler/icons-react";
import cx from "clsx";
import { Tooltip } from "@/ds";
import { FactionIcon } from "@/shared/ui/FactionIcon";
import { getPlanetData } from "@/entities/lookup/planets";
import { useAppStore, type BattleAttackerPick } from "@/state/appStore";
import { useGameData } from "@/state/useGameContext";
import type { Tile } from "@/entities/game/types";
import { t } from "@/i18n";
import { getPositionLabel } from "@/i18n/positionLabel";
import { buildPickedBattleUrl } from "./battleCalcLink";
import type { FactionHelpers } from "./useFactionHelpers";
import styles from "./SystemDossier.module.css";

function zoneName(pick: BattleAttackerPick): string {
  const planet = pick.planetId ? getPlanetData(pick.planetId)?.name : null;
  return planet
    ? `${planet} (${getPositionLabel(pick.position)})`
    : t("space area of {position}", {
        position: getPositionLabel(pick.position),
      });
}

function samePick(a: BattleAttackerPick, b: BattleAttackerPick) {
  return (
    a.position === b.position &&
    a.planetId === b.planetId &&
    a.faction === b.faction
  );
}

/** The picked zones in a sentence: "A", "A and B", "A, B and C". */
function zoneNames(picks: BattleAttackerPick[]): string {
  const names = picks.map(zoneName);
  return names.length < 2
    ? names.join("")
    : t("{names} and {last}", {
        names: names.slice(0, -1).join(", "),
        last: names[names.length - 1],
      });
}

/**
 * A force row's battle actions: add its force to the attacker, and, once an
 * attacker is gathered from any zones or systems, open the calculator with
 * that attacker against this force.
 */
export function PickedBattleActions({
  tile,
  planetId,
  faction,
  helpers,
}: {
  tile: Tile;
  planetId: string | null;
  faction: string;
  helpers: FactionHelpers;
}) {
  const picks = useAppStore((state) => state.battleAttackers);
  const togglePick = useAppStore((state) => state.toggleBattleAttacker);
  const gameData = useGameData();
  const self = { position: tile.position, planetId, faction };
  const picked = picks.some((pick) => samePick(pick, self));
  const attacker = picks[0]?.faction;

  const url =
    attacker && attacker !== faction
      ? buildPickedBattleUrl(
          gameData?.tiles,
          picks,
          tile,
          planetId,
          faction,
          helpers.playerFor,
        )
      : null;

  const name = helpers.displayName(faction);
  const pickTitle = picked
    ? t("Part of the attacker. Click to drop it")
    : attacker === faction
      ? t("Add {name}'s forces here to the attacker", { name })
      : attacker
        ? t("Pick {name} here as the attacker instead of {attacker}", {
            name,
            attacker: helpers.displayName(attacker),
          })
        : t(
            "Pick {name} here as the attacker, add more of its forces from other zones or systems, then open the battle calculator from the defender's row in any system",
            { name },
          );
  const calcTitle = attacker
    ? t(
        "{attacker} from {zones} attacking {name} here, in the battle calculator",
        {
          attacker: helpers.displayName(attacker),
          zones: zoneNames(picks),
          name,
        },
      )
    : "";

  return (
    <span className={styles.pickActions}>
      {url && (
        <Tooltip label={calcTitle} multiline maw={260}>
          <a
            className={cx(styles.calcLink, styles.pickCalc)}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={calcTitle}
          >
            <IconCalculator size={14} aria-hidden />
          </a>
        </Tooltip>
      )}
      <Tooltip label={pickTitle} multiline maw={260}>
        <button
          type="button"
          className={cx(styles.calcLink, picked && styles.pickOn)}
          aria-pressed={picked}
          aria-label={pickTitle}
          onClick={() => togglePick(self)}
        >
          <IconSword size={14} aria-hidden />
        </button>
      </Tooltip>
    </span>
  );
}

/** Names the picked attacker in the dossier's footer, with a way to clear it. */
export function PickedAttackerNote({ helpers }: { helpers: FactionHelpers }) {
  const picks = useAppStore((state) => state.battleAttackers);
  const clearPicks = useAppStore((state) => state.clearBattleAttackers);
  const pick = picks[0];
  if (!pick) return null;

  return (
    <span className={styles.pickNote}>
      <IconSword size={13} aria-hidden />
      {t("Attacker")}
      <FactionIcon faction={pick.faction} w={14} h={14} />
      <b>{helpers.displayName(pick.faction)}</b>
      <span>{t("from {zones}", { zones: zoneNames(picks) })}</span>
      <button
        type="button"
        className={styles.pickClear}
        onClick={clearPicks}
        aria-label={t("Clear the picked attacker")}
      >
        <IconX size={12} aria-hidden />
      </button>
    </span>
  );
}
