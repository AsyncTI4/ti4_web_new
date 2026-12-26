import { memo } from "react";
import { Chip } from "@/shared/ui/primitives/Chip";
import { t } from "@/i18n";
import styles from "./StatusIndicator.module.css";

type Props = {
  passed?: boolean;
  active?: boolean;
};

export const StatusIndicator = memo(function StatusIndicator({
  passed,
  active,
}: Props) {
  if (!passed && !active) return null;

  return (
    <Chip
      accent={passed ? "red" : "green"}
      title={passed ? t("PASSED") : t("ACTIVE")}
      size="xs"
      className={styles.indicator}
    />
  );
});
