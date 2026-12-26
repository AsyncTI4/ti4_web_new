import { countFragments } from "@/i18n/fragmentNames";
import {
  prettifyId,
  resolveCardName,
  resolvePlanetName,
  resolveTechName,
} from "./eventFormatting";
import { t, tn } from "@/i18n";

type TransactionItem = {
  sender: string;
  receiver: string;
  type: string;
  detail: string;
};

/** What a traded item looks like in the log, so each keeps its silhouette. */
export type TransactionItemKind =
  | "tg"
  | "comm"
  | "ac"
  | "pn"
  | "so"
  | "tech"
  | "relic"
  | "planet"
  | "other";

export type TransactionEntry = {
  kind: TransactionItemKind;
  label: string;
  /** Set for counted resources (trade goods, commodities, debt). */
  count?: number;
};

export type TransactionSide = {
  sender: string;
  items: TransactionEntry[];
};

const KIND_BY_TYPE: Record<string, TransactionItemKind> = {
  TGs: "tg",
  Comms: "comm",
  ACs: "ac",
  PNs: "pn",
  SOs: "so",
  Technology: "tech",
  shipOrders: "relic",
  starCharts: "relic",
  Planets: "planet",
  AlliancePlanets: "planet",
  dmz: "planet",
};

function toEntry(item: TransactionItem, label: string): TransactionEntry {
  const kind = KIND_BY_TYPE[item.type] ?? "other";
  if (kind === "tg" || kind === "comm") {
    return { kind, label, count: Number(item.detail) };
  }
  return { kind, label };
}

function parseTransactionItem(item: string): TransactionItem | null {
  const parts = item.split("_");
  if (parts.length < 4) return null;
  const sender = parts[0].replace(/^sending/, "");
  const receiver = parts[1].replace(/^receiving/, "");
  const type = parts[2];
  const detail = parts.slice(3).join("_");
  if (!sender || !receiver || !type || !detail) return null;
  return { sender, receiver, type, detail };
}

function genericCount(detail: string): { label: string; count: number } {
  const match = detail.match(/^(.*?)(\d+)$/);
  if (!match) return { label: detail, count: 1 };
  return { label: match[1], count: Number(match[2]) };
}

function formatTransactionItem({
  type,
  detail,
}: TransactionItem): string | null {
  switch (type) {
    case "TGs":
      return tn(Number(detail), "{count} trade good", "{count} trade goods");
    case "Comms":
      return tn(Number(detail), "{count} commodity", "{count} commodities");
    case "ACs": {
      const { label, count } = genericCount(detail);
      return label === "generic"
        ? tn(count, "{count} action card", "{count} action cards")
        : resolveCardName("CARD_PLAY_ACTION_CARD", detail);
    }
    case "PNs": {
      const { label, count } = genericCount(detail);
      return tn(
        label === "generic" ? count : 1,
        "{count} promissory note",
        "{count} promissory notes",
      );
    }
    case "SOs":
      return tn(
        genericCount(detail).count,
        "{count} secret objective",
        "{count} secret objectives",
      );
    case "Frags": {
      const { label, count } = genericCount(detail);
      return countFragments(count, label);
    }
    case "SendDebt":
      return tn(Number(detail), "{count} debt token", "{count} debt tokens");
    case "ClearDebt":
      return tn(
        Number(detail),
        "cleared {count} debt token",
        "cleared {count} debt tokens",
      );
    case "Planets":
    case "AlliancePlanets":
    case "dmz":
      return resolvePlanetName(detail.replace(/exhausted|refreshed/g, ""));
    case "Technology":
      return resolveTechName(detail);
    case "shipOrders":
    case "starCharts":
      return resolveCardName("CARD_PLAY_RELIC", detail);
    case "action":
      return t("{action} action", { action: prettifyId(detail) });
    case "details":
      return null;
    default:
      return prettifyId(detail || type);
  }
}

/** Groups formatted items by sender, listing `from` then `to` first. */
export function transactionSides(
  rawItems: string[],
  from?: string,
  to?: string,
): TransactionSide[] {
  const bySender = new Map<string, TransactionEntry[]>();
  for (const raw of rawItems) {
    const item = parseTransactionItem(raw);
    const formatted = item && formatTransactionItem(item);
    if (!item || !formatted) continue;
    const items = bySender.get(item.sender) ?? [];
    items.push(toEntry(item, formatted));
    bySender.set(item.sender, items);
  }

  const orderedSenders = [from, to].filter(
    (sender): sender is string => !!sender && bySender.has(sender),
  );
  for (const sender of bySender.keys()) {
    if (!orderedSenders.includes(sender)) orderedSenders.push(sender);
  }

  return orderedSenders.map((sender) => ({
    sender,
    items: bySender.get(sender) ?? [],
  }));
}
