import { getLocale, t, tn } from "@/i18n";
export function formatPercent(value: number | null) {
  return value == null ? t("N/A") : `${value.toFixed(1)}%`;
}

export function formatRatio(value: number | null) {
  return value == null ? t("N/A") : `${value.toFixed(2)}x`;
}

export function formatDate(value: number | null) {
  if (value == null) return t("N/A");
  return new Date(value).toLocaleDateString(getLocale());
}

export function gameCountLabel(count: number) {
  return tn(count, "{count} game", "{count} games");
}

/** Compact age for lane tables: "now", "12m", "3h", "4d", "6w". */
export function formatAgo(epochMs: number | null, now = Date.now()) {
  if (epochMs == null) return "";
  const minutes = Math.max(0, Math.floor((now - epochMs) / 60000));
  if (minutes < 1) return t("now");
  if (minutes < 60) return t("{count}m", { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("{count}h", { count: hours });
  const days = Math.floor(hours / 24);
  if (days < 14) return t("{count}d", { count: days });
  return t("{count}w", { count: Math.floor(days / 7) });
}
