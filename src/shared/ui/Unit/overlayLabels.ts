const SPECIAL_UNIT_OVERLAY_LABELS: Record<string, string> = {
  lady: "LADY",
  lord: "LORD",
  celagrom: "CELAGROM",
  thedeep: "The Deep",
  thedeepascended: "The Deep, Ascended",
};

const SPECIAL_FACTION_OVERLAY_LABELS: Record<
  string,
  Record<string, string>
> = {
  ghemina: {
    fs: "LORD",
  },
  dark: {
    fs: "The Deep",
  },
};

const THE_DEEP_ASCENDED_UNIT_ID = "deep_thedeepascended";

export function getUnitOverlayLabel(
  unitType: string,
  faction?: string,
  ownedUnitIds?: readonly string[],
): string | undefined {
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
