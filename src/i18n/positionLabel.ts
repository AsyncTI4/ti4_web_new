import { t } from "./translate";

const FRACTURE_POSITION = /^frac(\d+)$/;

export const isFracturePosition = (position: string) =>
  FRACTURE_POSITION.test(position);

/** A tile's position as players read it, e.g. "305" or "frac4". */
export function getPositionLabel(position: string) {
  const number = FRACTURE_POSITION.exec(position)?.[1];
  return number ? t("frac{number}", { number }) : position;
}
