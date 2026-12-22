import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { pruneFactionImageCache } from "@/entities/game/factionImageCache";

const STORAGE_KEY = "activeTabs";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function readStoredTabs(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as unknown;

    return Array.isArray(parsed)
      ? parsed.filter((tab): tab is string => isNonEmptyString(tab))
      : [];
  } catch (error) {
    console.warn("Failed to parse stored active tabs", error);
    return [];
  }
}

function persistTabs(tabs: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tabs));
  pruneFactionImageCache(tabs);
}

export function usePersistentGameTabs() {
  const navigate = useNavigate();
  const params = useParams<{ mapid?: string }>();
  const [activeTabs, setActiveTabs] = useState<string[]>([]);

  useEffect(() => {
    const storedTabs = readStoredTabs();
    const currentGame = params.mapid;
    const normalizedTabs = Array.from(
      new Set([...storedTabs, currentGame].filter(isNonEmptyString)),
    );
    setActiveTabs(normalizedTabs);
    pruneFactionImageCache(normalizedTabs);
  }, [params.mapid]);

  useEffect(() => {
    if (activeTabs.length === 0) return;
    persistTabs(activeTabs);
  }, [activeTabs]);

  const changeTab = (tab: string) => {
    if (!tab || tab === params.mapid) return;
    navigate(`/game/${tab}`);
  };

  const removeTabs = (tabValues: string[], fallbackTab?: string) => {
    const tabsToRemove = new Set(tabValues);
    if (tabsToRemove.size === 0) return;

    setActiveTabs((current) => {
      const remaining = current.filter((tab) => !tabsToRemove.has(tab));
      persistTabs(remaining);
      if (params.mapid && tabsToRemove.has(params.mapid)) {
        const nextTab =
          fallbackTab && !tabsToRemove.has(fallbackTab)
            ? fallbackTab
            : remaining[0];
        if (nextTab) changeTab(nextTab);
        else navigate("/");
      }
      return remaining;
    });
  };

  const removeTab = (tabValue: string) => removeTabs([tabValue]);

  return { activeTabs, changeTab, removeTab, removeTabs };
}
