import { t } from "./translate";

/** A player colour's name; the catalog lists them as "blue||color". */
export const getColorName = (color: string) => t(`${color}||color`);
