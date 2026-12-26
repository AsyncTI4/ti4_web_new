import type { ComponentType } from "react";
import { IconLayoutGrid, IconMap, IconTarget, IconUsers } from "@tabler/icons-react";
import { type Message, msg } from "@/i18n";

type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl";

type MainTabValue = "map" | "objectives" | "general" | "players";

type MainTabConfig = {
  value: MainTabValue;
  label: Message;
  Icon: ComponentType<{ size?: number }>;
  visibleFrom?: Breakpoint;
  hideOnMobile?: boolean;
};

export const MAIN_TAB_CONFIGS: MainTabConfig[] = [
  {
    value: "map",
    label: msg("Map"),
    Icon: IconMap,
    visibleFrom: "sm",
  },
  {
    value: "objectives",
    label: msg("Objectives"),
    Icon: IconTarget,
    visibleFrom: "sm",
  },
  {
    value: "general",
    label: msg("General"),
    Icon: IconLayoutGrid,
    visibleFrom: "sm",
  },
  {
    value: "players",
    label: msg("Player"),
    Icon: IconUsers,
    visibleFrom: "sm",
  },
];
