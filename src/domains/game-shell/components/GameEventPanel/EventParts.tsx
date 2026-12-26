import { useState } from "react";
import { getFactionName } from "@/entities/lookup/factions";
import { tn } from "@/i18n";
import { CircularFactionIcon } from "@/shared/ui/CircularFactionIcon";
import { SmoothPopover } from "@/shared/ui/SmoothPopover";
import { resolveUnitName } from "./eventFormatting";
import classes from "./GameEventPanel.module.css";

export function EventPopover({
  children,
  details,
  buttonClassName = classes.cardEventButton,
}: {
  children: React.ReactNode;
  details: React.ReactNode;
  buttonClassName?: string;
}) {
  const [opened, setOpened] = useState(false);

  return (
    <SmoothPopover opened={opened} onChange={setOpened}>
      <SmoothPopover.Target>
        <button
          type="button"
          className={buttonClassName}
          onClick={() => setOpened(true)}
        >
          {children}
        </button>
      </SmoothPopover.Target>
      <SmoothPopover.Dropdown>{details}</SmoothPopover.Dropdown>
    </SmoothPopover>
  );
}

export function SubFaction({ faction }: { faction: string }) {
  if (!faction) return null;
  return (
    <span className={classes.subFaction}>
      <CircularFactionIcon faction={faction} size={13} />
      {getFactionName(faction)}
    </span>
  );
}

export function ProductionSummary({
  units,
  cost,
}: {
  units: Record<string, number> | null;
  cost: number | null;
}) {
  const breakdown =
    units && Object.keys(units).length > 0
      ? Object.entries(units)
          .map(([id, count]) => `${count}× ${resolveUnitName(id)}`)
          .join(", ")
      : null;
  return (
    <>
      {breakdown && <span>{breakdown}</span>}
      {typeof cost === "number" && (
        <span className={classes.subMuted}>
          {breakdown ? "· " : ""}
          {tn(cost, "{count} resource", "{count} resources")}
        </span>
      )}
    </>
  );
}
