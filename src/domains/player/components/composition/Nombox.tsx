import { Box, Text } from "@/ds";
import { Surface } from "@/shared/ui/Surface";
import { units } from "@/entities/data/units";
import { CapturedUnitsData } from "@/entities/data/types";
import { t } from "@/i18n";
import styles from "./Nombox.module.css";
import { getColorAlias } from "@/entities/lookup/colors";
import { getFactionName } from "@/entities/lookup/factions";
import { useFactionColors } from "@/hooks/useFactionColors";
import { Unit } from "@/shared/ui/Unit";
import { getUnitOverlayLabel } from "@/shared/ui/Unit/overlayLabels";
import { FactionIcon } from "@/shared/ui/FactionIcon";
import { useGameData } from "@/state/useGameContext";

type Props = {
  capturedUnits?: CapturedUnitsData;
  orientation?: "vertical" | "horizontal";
};

/** Parses a captured-unit entry like "dread,3" or "carrier,4". */
const parseUnitString = (unitString: string) => {
  const [unitType, countStr] = unitString.split(",");
  const count = parseInt(countStr, 10);
  const unit = units.find((u) => u.baseType === unitType);

  return {
    unitType,
    count,
    asyncId: unit?.asyncId || unitType.substring(0, 2),
  };
};

export function Nombox({ capturedUnits, orientation = "vertical" }: Props) {
  const factionColorMap = useFactionColors();
  const gameData = useGameData();

  if (!capturedUnits || Object.keys(capturedUnits).length === 0) {
    return null;
  }

  return (
    <Surface className={styles.compactNombox} data-orientation={orientation}>
      <Text className={styles.compactTitle}>{t("CAPTURED")}</Text>
      <Box className={styles.compactGrid}>
        {Object.entries(capturedUnits).map(([factionName, unitStrings]) => {
          const colorAlias = getColorAlias(
            factionColorMap?.[factionName]?.color,
          );
          const factionPlayer = gameData?.playerData?.find(
            (player) => player.faction === factionName,
          );
          return (
            <Box key={factionName} className={styles.compactFaction}>
              <Box className={styles.compactFactionHeader}>
                <FactionIcon
                  faction={factionName}
                  className={styles.compactFactionIcon}
                />
                <Text className={styles.compactFactionName}>{getFactionName(factionName)}</Text>
              </Box>
              <Box className={styles.compactUnitsRow}>
                {unitStrings.map((unitString, index) => {
                  const { count, asyncId } = parseUnitString(unitString);
                  return (
                    <Box key={index} className={styles.compactUnitGroup}>
                      <Box className={styles.compactUnitContainer}>
                        <Unit
                          unitType={asyncId}
                          colorAlias={colorAlias}
                          faction={factionName}
                          overlayLabel={getUnitOverlayLabel(
                            asyncId,
                            factionName,
                            factionPlayer?.unitsOwned,
                          )}
                          className={styles.compactUnitImage}
                          scaleSprite
                          showFactionTokens={false}
                        />
                      </Box>
                      <Text className={styles.compactCountBadge}>×{count}</Text>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Surface>
  );
}
