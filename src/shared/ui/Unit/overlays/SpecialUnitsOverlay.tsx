import { englishText, t, type Message } from "@/i18n";
import "./SpecialUnitsOverlay.css";

type SpecialUnitsOverlayProps = {
  overlayLabel: Message;
};

export function SpecialUnitsOverlay({
  overlayLabel,
}: SpecialUnitsOverlayProps) {
  return (
    <div className="special-unit-overlay" aria-hidden="true">
      <span
        className="special-unit-badge"
        data-overlay-label={englishText(overlayLabel)}
      >
        {t(overlayLabel)}
      </span>
    </div>
  );
}
