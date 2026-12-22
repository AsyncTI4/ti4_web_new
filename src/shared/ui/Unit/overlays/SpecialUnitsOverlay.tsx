import "./SpecialUnitsOverlay.css";

type SpecialUnitsOverlayProps = {
  overlayLabel?: string;
};

export function SpecialUnitsOverlay({
  overlayLabel,
}: SpecialUnitsOverlayProps) {
  if (!overlayLabel) return null;

  return (
    <div className="special-unit-overlay" aria-hidden="true">
      <span
        className="special-unit-badge"
        data-overlay-label={overlayLabel}
      >
        {overlayLabel}
      </span>
    </div>
  );
}
