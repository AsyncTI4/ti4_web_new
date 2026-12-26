import { useId, type ReactNode } from "react";
import { Switch, SegmentedControl, Tabs } from "@/ds";
import { useSettingsStore } from "@/state/appStore";
import { isMobileDevice } from "@/utils/isTouchDevice";
import { AppModal } from "@/shared/ui/AppModal";
import type { ControlTokenDisplayMode } from "@/entities/game/controlTokenDisplay";
import { LanguageSelect } from "@/shared/ui/LanguageSelect";
import { type Message, msg, t } from "@/i18n";
import styles from "./SettingsModal.module.css";

type PlayerAreaToggleKey =
  | "showPlayerAreaCommandTokens"
  | "showPlayerAreaArmyStrength"
  | "showPlayerAreaUnitUpgrades"
  | "showPlayerAreaTotalSpend"
  | "showPlayerAreaReinforcements"
  | "showPlayerAreaFactionAbilities"
  | "showPlayerAreaNeighborship";

const PLAYER_AREA_TOGGLES: { key: PlayerAreaToggleKey; label: Message; description: Message }[] = [
  {
    key: "showPlayerAreaCommandTokens",
    label: msg("Command Tokens"),
    description: msg("Show tactical, fleet, and strategy command token counts."),
  },
  {
    key: "showPlayerAreaArmyStrength",
    label: msg("Army Strength"),
    description: msg("Show the ground and space strength summary."),
  },
  {
    key: "showPlayerAreaUnitUpgrades",
    label: msg("Unit Upgrades"),
    description: msg("Show upgraded-unit styling and upgrade faction badges."),
  },
  {
    key: "showPlayerAreaTotalSpend",
    label: msg("Total Spend"),
    description: msg("Show the literal total resource and influence spend column. Optimal spend stays visible."),
  },
  {
    key: "showPlayerAreaReinforcements",
    label: msg("Reinforcements"),
    description: msg("Show faction reinforcement tokens near planet cards, including sleepers, wormholes, breach, and galvanize tokens."),
  },
  {
    key: "showPlayerAreaFactionAbilities",
    label: msg("Faction Abilities"),
    description: msg("Show faction abilities, faction tech, and related custom notes."),
  },
  {
    key: "showPlayerAreaNeighborship",
    label: msg("Neighborship"),
    description: msg("Show neighbor faction icons."),
  },
];

type SettingsModalProps = {
  opened: boolean;
  onClose: () => void;
};

function SettingGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className={styles.group}>
      <span className={styles.groupLabel}>{label}</span>
      {children}
    </section>
  );
}

/** Label and description on the left, the control on the right. */
function SettingRow({
  label,
  description,
  htmlFor,
  children,
}: {
  label: string;
  description?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.row}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {description && <span className={styles.description}>{description}</span>}
      <span className={styles.control}>{children}</span>
    </div>
  );
}

function SwitchRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <SettingRow label={label} description={description} htmlFor={id}>
      <Switch
        id={id}
        checked={checked}
        onChange={(event) => onToggle(event.currentTarget.checked)}
        size="sm"
        aria-label={label}
      />
    </SettingRow>
  );
}

export function SettingsModal({ opened, onClose }: SettingsModalProps) {
  const settings = useSettingsStore((state) => state.settings);
  const handlers = useSettingsStore((state) => state.handlers);

  return (
    <AppModal opened={opened} onClose={onClose} title={t("Settings")} size={620} centered>
      <Tabs defaultValue="general">
        <Tabs.List className={styles.tabList}>
          <Tabs.Tab value="general" className={styles.tab}>
            {t("General")}
          </Tabs.Tab>
          <Tabs.Tab value="player-areas" className={styles.tab}>
            {t("Player areas")}
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="general" className={styles.panel}>
          <SettingGroup label={t("Map display")}>
            <SwitchRow
              label={t("Ownership overlays")}
              description={t("Tint systems by the player who controls them.")}
              checked={settings.overlaysEnabled}
              onToggle={() => handlers.toggleOverlays()}
            />
            <SettingRow
              label={t("Control tokens")}
              description={t("Ambiguous planets are empty or hold ground forces from more than one faction.")}
            >
              <SegmentedControl
                aria-label={t("Control tokens")}
                value={settings.controlTokenDisplayMode}
                onChange={(value) =>
                  handlers.updateSettings({
                    controlTokenDisplayMode: value as ControlTokenDisplayMode,
                  })
                }
                data={[
                  { label: t("Always"), value: "always" },
                  { label: t("If ambiguous"), value: "ambiguous" },
                  { label: t("If empty"), value: "empty" },
                ]}
              />
            </SettingRow>
            <SwitchRow
              label={t("Grey out exhausted planets")}
              description={t("Exhausted planets dim on the map.")}
              checked={settings.showExhaustedPlanets}
              onToggle={() => handlers.toggleShowExhaustedPlanets()}
            />
            <SwitchRow
              label={t("Red numbers on exhausted planets")}
              description={t("Resource and influence numbers of exhausted planets turn red.")}
              checked={settings.redExhaustedPlanetNumbers}
              onToggle={(checked) =>
                handlers.updateSettings({ redExhaustedPlanetNumbers: checked })
              }
            />
            <SwitchRow
              label={t("Accessible colours")}
              description={t("Blue, green, purple, yellow, red, pink, black, light gray, in seat order. Extra players keep their own colours.")}
              checked={settings.accessibleColors}
              onToggle={() => handlers.toggleAccessibleColors()}
            />
          </SettingGroup>

          {!isMobileDevice() && (
            <SettingGroup label={t("Layout")}>
              <SettingRow
                label={t("Map view")}
                description={t("Pannable is denser; panels give each area more room.")}
              >
                <SegmentedControl
                  aria-label={t("Map view")}
                  value={settings.mapViewPreference || "pannable"}
                  onChange={(value) =>
                    handlers.setMapViewPreference(value as "panels" | "pannable")
                  }
                  data={[
                    { label: t("Pannable"), value: "pannable" },
                    { label: t("Panels"), value: "panels" },
                  ]}
                />
              </SettingRow>
            </SettingGroup>
          )}

          <SettingGroup label={t("Interface")}>
            <SettingRow
              label={t("Language")}
              description={t("Automatic follows the language each game is played in, and your browser elsewhere.")}
            >
              <LanguageSelect />
            </SettingRow>
            <SwitchRow
              label={t("Collapse left panel")}
              description={t("Hide the objectives and laws panel on the left of the map.")}
              checked={settings.leftPanelCollapsed}
              onToggle={() => handlers.toggleLeftPanelCollapsed()}
            />
            <SwitchRow
              label={t("Collapse right panel")}
              description={t("Hide the player cards panel on the right of the map.")}
              checked={settings.rightPanelCollapsed}
              onToggle={() => handlers.toggleRightPanelCollapsed()}
            />
          </SettingGroup>
        </Tabs.Panel>

        <Tabs.Panel value="player-areas" className={styles.panel}>
          <SettingGroup label={t("Data groups")}>
            <p className={styles.intro}>
              {t("Choose which data groups appear in player area cards.")}
            </p>
            {PLAYER_AREA_TOGGLES.map(({ key, label, description }) => (
              <SwitchRow
                key={key}
                label={t(label)}
                description={t(description)}
                checked={settings[key]}
                onToggle={(checked) => handlers.updateSettings({ [key]: checked })}
              />
            ))}
          </SettingGroup>
        </Tabs.Panel>
      </Tabs>
    </AppModal>
  );
}
