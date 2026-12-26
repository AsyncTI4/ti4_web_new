import { type Message, msg, t } from "./translate";

const LEADER_TYPES: Partial<Record<string, Message>> = {
  agent: msg("agent"),
  commander: msg("commander"),
  hero: msg("hero"),
  envoy: msg("envoy"),
};

export const getLeaderTypeName = (type: string) => t(LEADER_TYPES[type] ?? type);
