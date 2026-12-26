import { tn } from "./translate";

/** "2 cultural fragments", by the bot's fragment codes: crf, hrf, irf and urf. */
export function countFragments(count: number, type: string) {
  switch (type.toLowerCase()) {
    case "crf":
      return tn(count, "{count} cultural fragment", "{count} cultural fragments");
    case "hrf":
      return tn(count, "{count} hazardous fragment", "{count} hazardous fragments");
    case "irf":
      return tn(count, "{count} industrial fragment", "{count} industrial fragments");
    case "urf":
      return tn(count, "{count} frontier fragment", "{count} frontier fragments");
    default:
      return tn(count, "{count} relic fragment", "{count} relic fragments");
  }
}
