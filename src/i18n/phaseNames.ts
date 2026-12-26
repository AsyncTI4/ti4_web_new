import { msg, t } from "./translate";

/** The phases cards name, in the capitalizations the bot's data uses. */
export const PHASE_LABELS = [
  msg("Action phase"),
  msg("Agenda phase"),
  msg("Status phase"),
  msg("Strategy phase"),
  msg("action phase"),
  msg("agenda phase"),
  msg("status phase"),
  msg("strategy phase"),
];

/** The game phases the event log is stamped with, as it spells them out. */
export const EVENT_PHASES = [
  msg("Player setup"),
  msg("Miltydraft"),
  msg("Strategy"),
  msg("Action"),
  msg("Status scoring"),
  msg("Status homework"),
  msg("Agendawaiting"),
  msg("Agenda"),
  msg("Agenda voting"),
  msg("Agenda end"),
];

export const getPhaseLabel = (phase: string) => t(`${phase} phase`);
