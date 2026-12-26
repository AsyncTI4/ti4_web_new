import { useEffect, useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { Alert, AppShell, Box, Tabs, SimpleGrid } from "@/ds";
import { MapHeaderSwitch } from "@/layout/MapHeaderSwitch";
import { FogViewerSelect } from "@/domains/game-shell/components/FogViewerSelect";
import { GamePage } from "@/pages/image-map/GamePage";
import { GameDataFetchError } from "@/api/usePlayerData";
import { isFogOfWarGameId } from "@/api/useFogViewAs";
import classes from "@/shared/ui/map/MapUI.module.css";
import ScoreBoard from "@/domains/objectives/components/ScoreBoard/ScoreBoard";
import { UpdateNeededScreen } from "@/domains/game-shell/components/chrome/UpdateNeededScreen";
import { SettingsModal } from "@/domains/settings/components/SettingsModal";
import { SystemDossierModal } from "@/domains/map/components/SystemDossier/SystemDossierModal";
import { KeyboardShortcutsModal } from "@/domains/game-shell/components/KeyboardShortcutsModal";
import { GameContextProvider } from "@/state/GameContextProvider";
import { useSettingsStore } from "@/state/appStore";
import {
  useGameData as useGameContext,
  useGameDataState,
} from "@/state/useGameContext";
import PlayerCard from "@/domains/player/components/composition/PlayerCard";
import { TabsControls } from "@/domains/game-shell/components/TabsControls";
import { useTabManagement } from "@/domains/tabs/hooks/useTabManagement";
import GeneralArea from "@/domains/game-shell/components/GeneralArea";
import { PannableMapView } from "@/domains/game-shell/components/layouts/PannableMapView";
import { MapView } from "@/domains/game-shell/components/layouts/MapView";
import { MapLoadingState } from "@/domains/map/components/MapLoadingState";
import { MapViewportLoader } from "@/shared/ui/primitives/MapViewportLoader";
import { MapViewSelectionModal } from "@/domains/game-shell/components/MapViewSelectionModal";
import { isMobileDevice } from "@/utils/isTouchDevice";
import { NavigationDrawer } from "@/domains/game-shell/components/navigation/NavigationDrawer";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { usePageThemeClass } from "@/hooks/usePageThemeClass";
import { PlayerDataErrorAlert } from "@/shared/ui/PlayerDataErrorAlert";
import { filterPlayersWithAssignedFaction } from "@/entities/game/playerUtils";
import { MAIN_TAB_CONFIGS } from "@/domains/game-shell/components/mainTabs";
import { TabPanelSection } from "@/domains/game-shell/components/TabPanelSection";
import { APP_HEADER_HEIGHT } from "@/shared/ui/AppHeader";
import { TabActiveContext } from "@/hooks/useIsTabActive";
import { MobileHandSheet } from "@/domains/game-shell/components/SecretHand";
import { MobileEventsSheet } from "@/domains/game-shell/components/GameEventPanel";
import { useSecretHandAccess } from "@/domains/game-shell/components/SecretHand/useSecretHandAccess";
import { GameVersionBadge } from "@/domains/game-shell/components/GameVersionBadge";
import { t } from "@/i18n";

const REQUIRED_VERSION_SCHEMA = 5;

type ContentProps = {
  pannable: boolean;
  onShowOldUI?: () => void;
};

type TabContentProps = {
  gameId: string;
  ready: boolean;
  isError: boolean;
  children: ReactNode;
};

/**
 * Every tab reads the same web-data document, so they all wait and fail the same
 * way. Without this they rendered an empty panel for both, which is why a slow
 * load and a dead game looked identical.
 */
function TabContent({ gameId, ready, isError, children }: TabContentProps) {
  if (ready) return <>{children}</>;
  if (isError) return <PlayerDataErrorAlert gameId={gameId} />;
  return <MapViewportLoader label={t("Acquiring game state")} />;
}

function GameMapContent({ pannable, onShowOldUI }: ContentProps) {
  const data = useGameContext();
  const gameDataState = useGameDataState();
  const isError = !!gameDataState?.isError;
  const params = useParams<{ mapid: string }>();
  const gameId = params.mapid!;

  const {
    activeTabs,
    changeTab,
    removeTab,
    clearInactiveTabs,
    canClearInactiveTabs,
    hasInactiveTabs,
  } = useTabManagement();
  const settings = useSettingsStore((state) => state.settings);
  const handlers = useSettingsStore((state) => state.handlers);
  const versionSchema = data?.versionSchema;
  const hasChannelLinks = !!(data?.actionsJumpLink || data?.tableTalkJumpLink);

  const [drawerOpened, setDrawerOpened] = useState(false);
  const [activeTab, setActiveTab] = useState("map");
  /* Desktop reaches the hand and event log through the floating map toolbar,
     which phones and the other desktop tabs do not show, so there they get
     their own entry points and sheets. */
  const { canViewSecretHand } = useSecretHandAccess();
  const isMobile = isMobileDevice();
  const onMapTab = activeTab === "map";
  const [handOpened, setHandOpened] = useState(false);
  const [eventsOpened, setEventsOpened] = useState(false);
  const openHand = canViewSecretHand ? () => setHandOpened(true) : undefined;
  const openEvents = () => setEventsOpened(true);
  const mobileOpenHand = isMobile ? openHand : undefined;
  const mobileOpenEvents = isMobile ? openEvents : undefined;
  const desktopOpenHand = !isMobile && !onMapTab ? openHand : undefined;
  const desktopOpenEvents = !isMobile && !onMapTab ? openEvents : undefined;
  // Tabs mount on first visit and then stay mounted (hidden), so switching back
  // to the map doesn't rebuild ~10k components every time.
  const [visitedTabs, setVisitedTabs] = useState(() => new Set(["map"]));

  const changeActiveTab = (value: string) => {
    setActiveTab(value);
    setVisitedTabs((prev) =>
      prev.has(value) ? prev : new Set(prev).add(value),
    );
  };

  const activePlayerName = data?.playerData?.find((p) => p.active)?.userName;
  useDocumentTitle(
    activePlayerName
      ? `⏳ ${activePlayerName} · ${gameId} - Async TI`
      : `${gameId} - Async TI`,
  );

  /* A bot that doesn't serve fogged web-data yet answers 404 for every Fog of War
     game (a missing game is a 400). The old UI's image route still handles login
     and seat checks for those, so fall back to it as production does. */
  const fogDataUnavailable =
    isFogOfWarGameId(gameId) &&
    gameDataState?.error instanceof GameDataFetchError &&
    gameDataState.error.status === 404;
  if (fogDataUnavailable) return <GamePage />;

  if (
    data &&
    !gameDataState?.isLoading &&
    (!versionSchema || versionSchema < REQUIRED_VERSION_SCHEMA)
  ) {
    return (
      <UpdateNeededScreen
        gameId={gameId}
        activeTabs={activeTabs}
        changeTab={changeTab}
        removeTab={removeTab}
        clearInactiveTabs={clearInactiveTabs}
        canClearInactiveTabs={canClearInactiveTabs}
        hasInactiveTabs={hasInactiveTabs}
      />
    );
  }

  return (
    <AppShell header={{ height: APP_HEADER_HEIGHT }}>
      <MapHeaderSwitch
        gameId={gameId}
        buttonLabel={t("OLD UI")}
        onButtonClick={onShowOldUI}
        hideOnMobile
      >
        <FogViewerSelect gameId={gameId} />
      </MapHeaderSwitch>

      <AppShell.Main>
        <Box
          className={classes.mainBackground}
          mod={{ "channel-links": hasChannelLinks }}
        >
          <Tabs
            value={activeTab}
            onChange={(value) => changeActiveTab(value || "map")}
            h={{ base: "100vh", sm: "calc(100vh - var(--app-header-height))" }}
            keepMounted
          >
            <Tabs.List className={classes.tabsList}>
              {MAIN_TAB_CONFIGS.map((tab) => {
                if (tab.hideOnMobile && isMobileDevice()) {
                  return null;
                }

                const Icon = tab.Icon;
                return (
                  <Tabs.Tab
                    key={tab.value}
                    value={tab.value}
                    className={classes.tabsTab}
                    leftSection={<Icon size={16} />}
                    visibleFrom={tab.visibleFrom}
                  >
                    {t(tab.label)}
                  </Tabs.Tab>
                );
              })}
              <TabsControls
                showSearch={onMapTab}
                onMenuClick={() => setDrawerOpened(true)}
                onCardsClick={mobileOpenHand}
                onEventsClick={mobileOpenEvents}
                onDesktopCardsClick={desktopOpenHand}
                onDesktopEventsClick={desktopOpenEvents}
                onTryDecalsClick={() =>
                  window.dispatchEvent(new CustomEvent("toggleTryDecals"))
                }
              />
            </Tabs.List>

            {/* Map Tab
                The board, both HUD decks and the floating controls only mount
                over real data — chrome calibrated to nothing is the artifact
                this replaces. */}
            <Tabs.Panel value="map" h="calc(100% - var(--map-tabs-height))">
              <TabActiveContext value={activeTab === "map"}>
                {!data ? (
                  <MapLoadingState gameId={gameId} />
                ) : pannable ? (
                  <PannableMapView gameId={gameId} />
                ) : (
                  <MapView gameId={gameId} />
                )}
              </TabActiveContext>
            </Tabs.Panel>

            <TabPanelSection
              value="players"
              className={classes.playersTabContent}
              visited={visitedTabs.has("players")}
            >
              <TabContent
                gameId={gameId}
                ready={!!data?.playerData}
                isError={isError}
              >
                <SimpleGrid cols={{ base: 1, md: 2, xl2: 3 }} spacing="sm">
                  {filterPlayersWithAssignedFaction(data?.playerData ?? []).map(
                    (player) => (
                      <PlayerCard key={player.color} playerData={player} />
                    ),
                  )}
                </SimpleGrid>
              </TabContent>
            </TabPanelSection>

            <TabPanelSection
              value="objectives"
              className={classes.playersTabContent}
              visited={visitedTabs.has("objectives")}
            >
              <TabContent gameId={gameId} ready={!!data} isError={isError}>
                <ScoreBoard />
              </TabContent>
            </TabPanelSection>

            <TabPanelSection
              value="general"
              className={classes.playersTabContent}
              visited={visitedTabs.has("general")}
            >
              <TabContent gameId={gameId} ready={!!data} isError={isError}>
                <GeneralArea />
              </TabContent>
            </TabPanelSection>
          </Tabs>
        </Box>
      </AppShell.Main>

      {!!data?.unsupportedPositions.length && (
        <Alert color="yellow" title={t("Map incomplete")} className={classes.positionWarning}>
          {t("Some tiles or player areas cannot be drawn because their positions are not supported yet: {unsupportedPositions}. Their game data is preserved.", { unsupportedPositions: data.unsupportedPositions.join(", ") })}
        </Alert>
      )}

      <SettingsModal
        opened={settings.settingsModalOpened}
        onClose={() => handlers.setSettingsModalOpened(false)}
      />

      <SystemDossierModal />

      <KeyboardShortcutsModal
        opened={settings.keyboardShortcutsModalOpened}
        onClose={() => handlers.setKeyboardShortcutsModalOpened(false)}
      />

      <NavigationDrawer
        opened={drawerOpened}
        onClose={() => setDrawerOpened(false)}
        activeTab={activeTab}
        onTabChange={changeActiveTab}
        gameId={gameId}
        activeTabs={activeTabs}
        onGameChange={changeTab}
        onRemoveTab={removeTab}
        onShowOldUI={onShowOldUI}
        onCardsClick={mobileOpenHand}
        onEventsClick={mobileOpenEvents}
      />

      {canViewSecretHand && (
        <MobileHandSheet
          gameId={gameId}
          opened={handOpened}
          onClose={() => setHandOpened(false)}
        />
      )}

      <MobileEventsSheet
        opened={eventsOpened}
        onClose={() => setEventsOpened(false)}
      />

      {!isMobile && <GameVersionBadge gameId={gameId} />}
    </AppShell>
  );
}

type Props = {
  onShowOldUI?: () => void;
};

function GameMapPage({ onShowOldUI }: Props) {
  const params = useParams<{ mapid: string }>();
  const gameId = params.mapid!;
  const themeClassName = usePageThemeClass({ mobile: isMobileDevice() });
  const mapViewPreference = useSettingsStore(
    (state) => state.settings.mapViewPreference,
  );
  const handlers = useSettingsStore((state) => state.handlers);

  const [showSelectionModal, setShowSelectionModal] = useState(false);

  useEffect(() => {
    if (isMobileDevice()) {
      setShowSelectionModal(false);
      return;
    }
    if (!mapViewPreference) {
      setShowSelectionModal(true);
    }
  }, [mapViewPreference]);

  const effectivePannable = isMobileDevice() || mapViewPreference !== "panels";

  return (
    <>
      <GameContextProvider gameId={gameId}>
        <div className={themeClassName}>
          <GameMapContent
            pannable={effectivePannable}
            onShowOldUI={onShowOldUI}
          />
        </div>
      </GameContextProvider>
      {!isMobileDevice() && (
        <MapViewSelectionModal
          opened={showSelectionModal}
          onClose={() => setShowSelectionModal(false)}
          onSelect={handlers.setMapViewPreference}
        />
      )}
    </>
  );
}

export default GameMapPage;
