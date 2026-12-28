import { msg, type Message } from "@/i18n";

const SPECIAL_UNIT_OVERLAY_LABELS: Record<string, Message> = {
  lady: msg("LADY"),
  lord: msg("LORD"),
  celagrom: msg("CELAGROM"),
  thedeep: msg("The Deep"),
  thedeepascended: msg("The Deep, Ascended"),
};

const SPECIAL_FACTION_OVERLAY_LABELS: Record<
  string,
  Record<string, Message>
> = {
  ghemina: {
    fs: msg("LORD"),
  },
  dark: {
    fs: msg("The Deep"),
  },
};

const THE_DEEP_ASCENDED_UNIT_ID = "deep_thedeepascended";

export function getUnitOverlayLabel(
  unitType: string,
  faction?: string,
  ownedUnitIds?: readonly string[],
): Message | undefined {
  const factionLabel =
    SPECIAL_FACTION_OVERLAY_LABELS[faction ?? ""]?.[unitType];
  if (factionLabel) return factionLabel;

  if (
    unitType === "thedeep" &&
    ownedUnitIds?.includes(THE_DEEP_ASCENDED_UNIT_ID)
  ) {
    return SPECIAL_UNIT_OVERLAY_LABELS.thedeepascended;
  }

  return (
    SPECIAL_UNIT_OVERLAY_LABELS[unitType]
  );
}
