import { englishText, type Message, msg, t } from "@/i18n";
import { inEnglish } from "@/i18n/englishGameData";
import { getGenericUnitDataByAsyncId } from "./units";

/** Generic unit names; a faction's own unit name would mislabel the type. */
const UNIT_TYPE_NAMES: Partial<Record<string, Message>> = {
  ws: msg("War sun"),
  fs: msg("Flagship"),
  dn: msg("Dreadnought"),
  ca: msg("Cruiser"),
  cv: msg("Carrier"),
  dd: msg("Destroyer"),
  ff: msg("Fighter"),
  gf: msg("Infantry"),
  mf: msg("Mech"),
  pd: msg("PDS"),
  sd: msg("Space dock"),
};

export function getEnglishUnitName(unitType: string) {
  const name = UNIT_TYPE_NAMES[unitType];
  if (name) return englishText(name);
  const unit = getGenericUnitDataByAsyncId(unitType);
  return (unit ? inEnglish(unit).name : unitType);
}

export function getUnitTypeName(unitType: string) {
  const name = UNIT_TYPE_NAMES[unitType];
  if (name) return t(name);
  return getGenericUnitDataByAsyncId(unitType)?.name ?? unitType;
}
