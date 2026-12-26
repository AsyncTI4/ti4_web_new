import { Box, Text } from "@/ds";
import { t } from "@/i18n";
import styles from "./SpeakerToken.module.css";

export function SpeakerToken() {
  return (
    <Box className={styles.root}>
      <Text ff="heading" size="xs" fw={700} className={styles.label}>
        {t("SPEAKER")}
      </Text>
    </Box>
  );
}
