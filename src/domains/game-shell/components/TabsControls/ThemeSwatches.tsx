import { SettingsStore, useSettingsStore } from "@/state/appStore";
import { type Message, msg, t } from "@/i18n";
import classes from "./ThemeSwatches.module.css";

type ThemeName = SettingsStore["settings"]["themeName"];

/* Each swatch previews its theme's ground, so the colours here are the themes'
   own identities rather than UI chrome. */
const THEME_SWATCHES: { name: ThemeName; label: Message; fill: string }[] = [
  { name: "midnightgraytheme", label: msg("Midnight Gray"), fill: "#2a2a2e" },
  { name: "midnightbluetheme", label: msg("Blue"), fill: "#1e3a8a" },
  { name: "midnightredtheme", label: msg("Red"), fill: "#7f1d1d" },
  { name: "midnightviolettheme", label: msg("Violet"), fill: "#5b21b6" },
  { name: "midnightgreentheme", label: msg("Green"), fill: "#14532d" },
  {
    name: "vaporwavetheme",
    label: msg("Vaporwave"),
    fill: "linear-gradient(135deg, #ff3cc8, #00dcff)",
  },
];

export function ThemeSwatches() {
  const themeName = useSettingsStore((state) => state.settings.themeName);
  const setThemeName = useSettingsStore((state) => state.handlers.setThemeName);

  return (
    <div className={classes.swatches} role="group" aria-label={t("Theme")}>
      {THEME_SWATCHES.map(({ name, label, fill }) => (
        <button
          key={name}
          type="button"
          className={classes.swatch}
          onClick={() => setThemeName(name)}
          aria-label={t("Switch to {label} theme", { label: t(label) })}
          aria-pressed={themeName === name}
          title={t(label)}
          style={{ "--swatch": fill } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
