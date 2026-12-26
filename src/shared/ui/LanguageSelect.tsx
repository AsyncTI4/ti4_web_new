import { SegmentedControl } from "@/ds";
import { t } from "@/i18n";
import {
  setLanguagePreference,
  useLanguagePreference,
  type Language,
} from "@/i18n/language";

const AUTOMATIC = "auto";

/** The viewer's language. Automatic follows the open game, else the browser. */
export function LanguageSelect() {
  const preference = useLanguagePreference();

  return (
    <SegmentedControl
      aria-label={t("Language")}
      value={preference ?? AUTOMATIC}
      onChange={(value) =>
        setLanguagePreference(value === AUTOMATIC ? null : (value as Language))
      }
      data={[
        { label: t("Automatic"), value: AUTOMATIC },
        { label: "English", value: "en" },
        { label: "Русский", value: "ru" },
      ]}
    />
  );
}
