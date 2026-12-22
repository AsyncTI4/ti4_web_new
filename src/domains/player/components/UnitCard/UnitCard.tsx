import { useDisclosure } from "@/hooks/useDisclosure";
import styles from "./UnitCard.module.css";
import { UnitDetailsCard } from "@/domains/cards/components/UnitDetailsCard";
import { SmoothPopover } from "@/shared/ui/SmoothPopover";
import { Unit } from "@/shared/ui/Unit";
import { getUnitOverlayLabel } from "@/shared/ui/Unit/overlayLabels";
import { BaseCard } from "./BaseCard";
import { DenseUnitCell } from "./DenseUnitCell";
import { getColorAlias } from "@/entities/lookup/colors";
import {
  getOwnedTwilightsFallUnitByAsyncId,
  getUnitData,
  isNekroFlagship,
} from "@/entities/lookup/units";
import { useGameContext } from "@/state/useGameContext";
import {
  combatTechs,
  ownedPlayAreaUpgrades,
} from "@/entities/game/unitModifiers";

type Props = {
  unitId: string;
  color?: string;
  deployedCount: number;
  unitCap?: number;
  condensed?: boolean;
  showUpgradeState?: boolean;
};

const DEFAULT_UNIT_CAPS = {
  carrier: 4,
  mech: 4,
  flagship: 1,
  spacedock: 3,
  dreadnought: 5,
  destroyer: 8,
  cruiser: 8,
  pds: 6,
  warsun: 2,
  infantry: 12,
  fighter: 10,
};

export function UnitCard({
  unitId,
  color,
  deployedCount,
  unitCap: unitCapProp,
  condensed,
  showUpgradeState = true,
}: Props) {
  const { opened, setOpened, toggle } = useDisclosure(false);
  const unitData = getUnitData(unitId);
  const colorAlias = getColorAlias(color);
  const gameData = useGameContext();

  if (!unitData) return null;

  const playerData = color
    ? gameData?.playerData?.find((p) => p.color === color)
    : undefined;
  const playerUnitsOwned = playerData?.unitsOwned;
  const overlayLabel = getUnitOverlayLabel(
    unitData.asyncId,
    unitData.faction,
    playerUnitsOwned,
  );

  /* Upgrades kept beside the unit card (Eidolon mechs, Echo of Ascension). */
  const playAreaUpgradeFactions = ownedPlayAreaUpgrades(
    unitData.baseType,
    playerUnitsOwned,
  )
    .filter((id) => id !== unitData.id)
    .map((id) => getUnitData(id)?.faction)
    .filter((faction): faction is string => !!faction);
  const ownedTwilightsFallUnit = getOwnedTwilightsFallUnitByAsyncId(
    unitData.asyncId,
    playerUnitsOwned
  );

  /* Techs that change every unit's combat roll (Unrelenting) light the card
     and add their faction's badge, as the play-area upgrades do. */
  const combatTechFactions = combatTechs(unitData, playerData).map(
    (tech) => tech.faction,
  );

  const allUpgradeFactions = Array.from(new Set([
    ...playAreaUpgradeFactions,
    ...combatTechFactions,
    ...(ownedTwilightsFallUnit?.faction ? [ownedTwilightsFallUnit.faction] : []),
  ]));
  const unitIsUpgraded =
    unitData.upgradesFromUnitId !== undefined || unitData.baseType === "warsun";
  const isUpgraded =
    showUpgradeState && (unitIsUpgraded || allUpgradeFactions.length > 0);
  const upgradeFactions =
    showUpgradeState && allUpgradeFactions.length > 0
      ? allUpgradeFactions
      : undefined;
  const isFaction = unitData.faction !== undefined;
  const defaultCap =
    DEFAULT_UNIT_CAPS[unitData.baseType as keyof typeof DEFAULT_UNIT_CAPS];
  const unitCap = unitCapProp ?? defaultCap;
  const reinforcements = unitCap - deployedCount;

  return (
    <SmoothPopover opened={opened} onChange={setOpened}>
      <SmoothPopover.Target>
        {condensed ? (
          <DenseUnitCell
            image={
              <Unit
                unitType={unitData.asyncId}
                colorAlias={colorAlias}
                faction={unitData.faction}
                overlayLabel={overlayLabel}
                className={styles.denseUnitImage}
                scaleSprite
                showFactionTokens={false}
              />
            }
            reinforcements={reinforcements}
            totalCapacity={unitCap}
            upgraded={isUpgraded}
            faction={isFaction ? unitData.faction : undefined}
            upgradeFactions={upgradeFactions}
            onClick={toggle}
          />
        ) : (
          <div style={{ minWidth: "44px" }}>
            <BaseCard
              onClick={toggle}
              isUpgraded={isUpgraded}
              isFaction={isFaction}
              faction={unitData.faction}
              reinforcements={reinforcements}
              totalCapacity={unitCap}
              upgradeFactions={upgradeFactions}
            >
              <Unit
                unitType={unitData.asyncId}
                colorAlias={colorAlias}
                faction={unitData.faction}
                overlayLabel={overlayLabel}
                className={styles.unitImage}
                scaleSprite
                showFactionTokens={false}
              />
            </BaseCard>
          </div>
        )}
      </SmoothPopover.Target>
      <SmoothPopover.Dropdown className={styles.popoverDropdown}>
        <UnitDetailsCard
          unitId={unitId}
          color={color}
          playerUnitsOwned={
            unitId === "pinktf_flagship" ? playerUnitsOwned : undefined
          }
          valefarZTargets={
            isNekroFlagship(unitId) ? playerData?.valefarZTargets : undefined
          }
          allPlayerData={
            isNekroFlagship(unitId) ? gameData?.playerData : undefined
          }
        />
      </SmoothPopover.Dropdown>
    </SmoothPopover>
  );
}
