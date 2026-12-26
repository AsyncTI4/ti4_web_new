import { createStore } from "zustand";
import type { DashboardSettingsUpdateRequest } from "./userSettings";

type Draft = {
  userId: string;
  changes: Partial<DashboardSettingsUpdateRequest>;
};

/** The router retains loader data across language remounts and releases it on navigation. */
export function createSettingsDraft() {
  return createStore<Draft>(() => ({ userId: "", changes: {} }));
}

export type SettingsDraft = ReturnType<typeof createSettingsDraft>;

export function changesForUser(pending: Draft, userId: string) {
  return pending.userId === userId ? pending.changes : {};
}
