import { AppShell, Center, Stack, Title, Text, Button } from "@/ds";
import { IconAlertTriangle, IconRefresh } from "@tabler/icons-react";
import { HeaderMenu } from "@/domains/tabs/components/HeaderMenu";
import { Surface } from "@/shared/ui/Surface";
import { t } from "@/i18n";
import classes from "./UpdateNeededScreen.module.css";
import { APP_HEADER_HEIGHT, AppHeader } from "@/shared/ui/AppHeader";
import type { EnrichedTab } from "@/domains/tabs/hooks/useTabManagement";

type UpdateNeededScreenProps = {
  gameId: string;
  activeTabs: EnrichedTab[];
  changeTab: (tab: string) => void;
  removeTab: (tab: string) => void;
  clearInactiveTabs: () => void;
  canClearInactiveTabs: boolean;
  hasInactiveTabs: boolean;
};

export function UpdateNeededScreen({
  gameId,
  activeTabs,
  changeTab,
  removeTab,
  clearInactiveTabs,
  canClearInactiveTabs,
  hasInactiveTabs,
}: UpdateNeededScreenProps) {
  return (
    <AppShell header={{ height: APP_HEADER_HEIGHT }}>
      <AppHeader
        showDivider={false}
        groupProps={{ className: classes.headerGroup }}
      >
        <div className={classes.logoDivider} />
        <HeaderMenu
          mapId={gameId}
          activeTabs={activeTabs}
          changeTab={changeTab}
          removeTab={removeTab}
          clearInactiveTabs={clearInactiveTabs}
          canClearInactiveTabs={canClearInactiveTabs}
          hasInactiveTabs={hasInactiveTabs}
        />
      </AppHeader>

      <AppShell.Main>
        <Center className={classes.container}>
          <Surface
            pattern="grid"
            cornerAccents={true}
            className={classes.updateCard}
            p="xl"
            style={{
              maxWidth: 500,
              boxShadow: "0 0 20px rgba(234, 179, 8, 0.15)",
            }}
          >
            <Stack className={classes.contentStack}>
              <IconAlertTriangle size={64} className={classes.warningIcon} />

              <Title order={2} className={classes.title}>
                {t("Update Needed")}
              </Title>

              <Text size="lg" className={classes.description}>
                {t("Please hit 'refresh map' in your map-info thread to update the UI")}
              </Text>

              <Button
                size="lg"
                radius="md"
                onClick={() => window.location.reload()}
                leftSection={<IconRefresh size={18} />}
                className={classes.reloadButton}
              >
                {t("Reload Page")}
              </Button>
            </Stack>
          </Surface>
        </Center>
      </AppShell.Main>
    </AppShell>
  );
}
