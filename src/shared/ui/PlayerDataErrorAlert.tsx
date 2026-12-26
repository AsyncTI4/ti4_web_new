import { Alert, type AlertProps } from "@/ds";
import { IconAlertCircle } from "@tabler/icons-react";
import { t } from "@/i18n";

type PlayerDataErrorAlertProps = Omit<
  AlertProps,
  "title" | "color" | "variant" | "icon"
> & {
  gameId: string;
  /**
   * Override the default message. Default: "Could not load player data for game {gameId}. Please try again later."
   */
  message?: string;
};

export function PlayerDataErrorAlert({
  gameId,
  message = t("Could not load player data for game {gameId}. Please try again later.", { gameId }),
  ...alertProps
}: PlayerDataErrorAlertProps) {
  return (
    <Alert
      color="red"
      title={t("Error loading player data")}
      icon={<IconAlertCircle />}
      {...alertProps}
    >
      {message}
    </Alert>
  );
}
