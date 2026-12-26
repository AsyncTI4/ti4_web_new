import { Button } from "@/ds";
import { IconLayoutGrid, IconHandMove } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import type { MapViewPreference } from "@/utils/mapViewPreference";
import { type Message, msg, t } from "@/i18n";
import { MapViewPreferenceOption } from "./MapViewPreferenceOption";
import { AppModal } from "@/shared/ui/AppModal";
import classes from "./MapViewSelectionModal.module.css";

type MapViewSelectionModalProps = {
  opened: boolean;
  onClose: () => void;
  onSelect: (preference: MapViewPreference) => void;
};

const OPTIONS: {
  value: MapViewPreference;
  label: Message;
  tagline: Message;
  description: Message;
  icon: ReactNode;
}[] = [
  {
    value: "pannable",
    label: msg("Pannable"),
    tagline: msg("Dense · recommended"),
    description:
      msg("One draggable canvas with the board and every player area. Best for comparing the whole table."),
    icon: <IconHandMove size={16} aria-hidden />,
  },
  {
    value: "panels",
    label: msg("Panels"),
    tagline: msg("More room"),
    description:
      msg("The board in the middle with objectives and players in side panels. A calmer read."),
    icon: <IconLayoutGrid size={16} aria-hidden />,
  },
];

export function MapViewSelectionModal({
  opened,
  onClose,
  onSelect,
}: MapViewSelectionModalProps) {
  const [selectedPreference, setSelectedPreference] =
    useState<MapViewPreference>("pannable");

  const handleConfirm = () => {
    onSelect(selectedPreference);
    onClose();
  };

  const handleClose = () => {
    setSelectedPreference("pannable");
    onClose();
  };

  const selectedLabel = t(
    OPTIONS.find((option) => option.value === selectedPreference)?.label ?? "",
  );

  return (
    <AppModal
      opened={opened}
      onClose={handleClose}
      title={t("Choose map view")}
      size={520}
      padding={0}
    >
      <div className="overlay-modal-content">
        <div className={classes.choices}>
          {OPTIONS.map(({ value, label, tagline, description, icon }) => (
            <MapViewPreferenceOption
              key={value}
              value={value}
              label={t(label)}
              tagline={t(tagline)}
              description={t(description)}
              icon={icon}
              selected={selectedPreference === value}
              onSelect={setSelectedPreference}
            />
          ))}
        </div>
        <p className="overlay-modal-note">{t("You can change this later in Settings.")}</p>
      </div>
      <footer className="overlay-modal-footer">
        <Button variant="subtle" onClick={handleClose}>
          {t("Cancel")}
        </Button>
        <Button color="var(--ds-accent)" onClick={handleConfirm}>
          {t("Use {selectedLabel}", { selectedLabel: selectedLabel.toLowerCase() })}
        </Button>
      </footer>
    </AppModal>
  );
}
