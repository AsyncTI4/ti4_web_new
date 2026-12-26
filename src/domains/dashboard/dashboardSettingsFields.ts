import { colors } from "@/entities/data/colors";
import { getLocale, type Message, msg, t } from "@/i18n";
import { getColorName } from "@/i18n/colorNames";
import {
  META_PREFERENCE_OPTIONS,
  PERSONAL_PING_INTERVAL_OPTIONS,
  SECRET_SCORING_OPTIONS,
  SUPPORT_PREFERENCE_OPTIONS,
  TAKEBACK_PREFERENCE_OPTIONS,
  VOLTRON_STYLE_OPTIONS,
  WHISPER_PREFERENCE_OPTIONS,
  WINMAKING_PREFERENCE_OPTIONS,
  type DashboardSettingsResponse,
  type DashboardSettingsUpdateRequest,
} from "./userSettings";

export type Settings = DashboardSettingsUpdateRequest;
type KeysOfType<V> = {
  [K in keyof Settings]: Settings[K] extends V ? K : never;
}[keyof Settings];
export type Option = {
  value: string;
  /** A function where the label is put together from parts. */
  label: Message | (() => string);
};

export type FieldSpec = { label: Message; description: Message } & (
  | { kind: "switch"; key: KeysOfType<boolean> }
  | { kind: "select"; key: KeysOfType<string>; data: Option[] }
  | { kind: "numberSelect"; key: KeysOfType<number>; data: Option[] }
  | { kind: "number"; key: KeysOfType<number>; min: number; max: number }
  | { kind: "multiSelect"; key: KeysOfType<string[]>; data: Option[] }
  | { kind: "hourMultiSelect"; key: KeysOfType<number[]>; data: Option[] }
);

export type SectionSpec = {
  title: Message;
  description: Message;
  fields: FieldSpec[];
};

const COLOR_OPTIONS = colors.map((color) => ({
  value: color.name,
  label: () => getColorName(color.displayName ?? color.name),
}));

const AFK_HOUR_OPTIONS = Array.from({ length: 24 }, (_, hour) => ({
  value: String(hour),
  label: () => `${hour}:00 UTC`,
}));

export const EDITABLE_SECTIONS: SectionSpec[] = [
  {
    title: msg("Turn alerts and automation"),
    description:
      msg("Timing, reminders, and automatic pass behavior for common Discord prompts."),
    fields: [
      {
        kind: "numberSelect",
        key: "personalPingInterval",
        label: msg("Personal ping interval"),
        description:
          msg("How long the bot waits before pinging you when it becomes your turn."),
        data: PERSONAL_PING_INTERVAL_OPTIONS,
      },
      {
        kind: "switch",
        key: "pingOnNextTurn",
        label: msg("Ping on next turn"),
        description:
          msg("One-shot reminder that pings you the next time any of your games reaches your turn."),
      },
      {
        kind: "number",
        key: "autoNoSaboInterval",
        label: msg("Auto no-sabo median"),
        description:
          msg("Median hours the bot should wait before auto-reacting 'No Sabo' when you do not have relevant responses. Set 0 to turn it off."),
        min: 0,
        max: 168,
      },
      {
        kind: "switch",
        key: "prefersPassOnWhensAfters",
        label: msg("Auto pass on whens/afters"),
        description:
          msg("Lets the bot auto-pass on agenda windows when you have no valid 'when' or 'after' actions."),
      },
      {
        kind: "switch",
        key: "prefersPrePassOnSC",
        label: msg("Pre-decline strategy card prompts"),
        description:
          msg("Prompts you to pre-decline strategy card windows so the bot can move faster when you already know you will pass."),
      },
      {
        kind: "select",
        key: "sandbagPref",
        label: msg("Secret scoring assistance"),
        description:
          msg("Controls whether the bot may automatically answer that you cannot score a secret objective."),
        data: SECRET_SCORING_OPTIONS,
      },
      {
        kind: "switch",
        key: "prefersWrongButtonEphemeral",
        label: msg("Ephemeral wrong-button warning"),
        description:
          msg("Keeps 'these buttons are for someone else' notices visible only to you."),
      },
    ],
  },
  {
    title: msg("Interface and convenience"),
    description:
      msg("Default presentation and transaction behaviors that shape how your games feel."),
    fields: [
      {
        kind: "multiSelect",
        key: "preferredColors",
        label: msg("Preferred player colors"),
        description:
          msg("Ordered list of colors the bot should prefer when a game lets you pick."),
        data: COLOR_OPTIONS,
      },
      {
        kind: "select",
        key: "voltronStyle",
        label: msg("Voltron style"),
        description:
          msg("Chooses the visual style for your Eidolon Maximum / Voltron presentation."),
        data: VOLTRON_STYLE_OPTIONS,
      },
      {
        kind: "switch",
        key: "prefersDistanceBasedTacticalActions",
        label: msg("Distance-based tactical actions"),
        description:
          msg("Shows tactical action choices by distance from your current position instead of by map ring."),
      },
      {
        kind: "switch",
        key: "showTransactables",
        label: msg("Show transactables at transaction start"),
        description:
          msg("Displays player areas automatically when a transaction begins so you can see what can be traded."),
      },
      {
        kind: "switch",
        key: "prefersAutoDebtClearance",
        label: msg("Auto debt clearance"),
        description:
          msg("Automatically clears debt when you send trade goods or commodities."),
      },
      {
        kind: "switch",
        key: "prefersPillageMsg",
        label: msg("Show Pillage flavor text"),
        description:
          msg("Keeps the reminder/flavor text attached to Pillage interactions."),
      },
      {
        kind: "switch",
        key: "prefersSarweenMsg",
        label: msg("Show Sarween flavor text"),
        description:
          msg("Keeps the reminder/flavor text attached to Sarween Tools interactions."),
      },
    ],
  },
  {
    title: msg("Availability and presence"),
    description:
      msg("Global availability settings the bot uses when deciding when to nudge you."),
    fields: [
      {
        kind: "switch",
        key: "activityTracking",
        label: msg("Activity tracking"),
        description:
          msg("Allows the bot to build an hourly activity profile based on when you interact. Turning this off also clears the stored activity histogram."),
      },
      {
        kind: "hourMultiSelect",
        key: "afkHours",
        label: msg("AFK hours"),
        description:
          msg("UTC hours during which the bot should treat you as away across all games."),
        data: AFK_HOUR_OPTIONS,
      },
    ],
  },
  {
    title: msg("Table conduct preferences"),
    description:
      msg("Survey-backed social preferences that help other players understand your expected table norms."),
    fields: [
      {
        kind: "select",
        key: "whisperPref",
        label: msg("Whispers"),
        description:
          msg("Your preference for hidden deals and secret communication."),
        data: WHISPER_PREFERENCE_OPTIONS,
      },
      {
        kind: "select",
        key: "supportPref",
        label: msg("Support for the Throne"),
        description:
          msg("Your preferred table rule for Support swaps and related diplomacy."),
        data: SUPPORT_PREFERENCE_OPTIONS,
      },
      {
        kind: "select",
        key: "takebackPref",
        label: msg("Rollback disputes"),
        description:
          msg("How you would prefer takeback or rollback disagreements to be settled."),
        data: TAKEBACK_PREFERENCE_OPTIONS,
      },
      {
        kind: "select",
        key: "winmakingPref",
        label: msg("Winmaking stance"),
        description:
          msg("Your stated view on whether winmaking is acceptable and under what conditions."),
        data: WINMAKING_PREFERENCE_OPTIONS,
      },
      {
        kind: "select",
        key: "metaPref",
        label: msg("Meta preference"),
        description:
          msg("Signals whether you dislike early aggressive 'space risk' games or slower passive 'boat float' games more."),
        data: META_PREFERENCE_OPTIONS,
      },
    ],
  },
];

function createGameLockLabel({
  lockedFromCreatingGames,
  myDateTime,
}: DashboardSettingsResponse) {
  if (!lockedFromCreatingGames) return t("Not locked");
  if (!myDateTime) return t("Locked");
  return t("Locked until {date}", {
    date: new Date(myDateTime).toLocaleString(getLocale()),
  });
}

export const READ_ONLY_FIELDS: {
  label: Message;
  description: Message;
  value: (data: DashboardSettingsResponse) => string;
}[] = [
  {
    label: msg("User ID"),
    description: msg("Discord account id tied to the authenticated session."),
    value: (data) => data.userId,
  },
  {
    label: msg("Game limit"),
    description:
      msg("Administrative cap on how many games you may create or join. This is not editable from the dashboard."),
    value: (data) => String(data.gameLimit),
  },
  {
    label: msg("Create-game lock"),
    description: msg("Shows whether you are currently blocked from creating games."),
    value: createGameLockLabel,
  },
  {
    label: msg("Statistics opt-in"),
    description:
      msg("Whether you have already answered the stats visibility questions."),
    value: (data) =>
      data.hasIndicatedStatPreferences ? t("Provided") : t("Not provided"),
  },
  {
    label: msg("Survey answered"),
    description:
      msg("Whether you have completed the async social-preferences survey."),
    value: (data) => (data.hasAnsweredSurvey ? t("Yes") : t("No")),
  },
];
