import { Stack } from "@/ds";
import { ReactNode, useState } from "react";
import { Cardback } from "@/shared/ui/Cardback";
import { AppModal } from "@/shared/ui/AppModal";
import { t } from "@/i18n";
import styles from "./CardbackModal.module.css";

type CardbackModalProps = {
  imageSrc: string;
  alt: string;
  title: string;
  /** Hover label naming the deck; defaults to the title. */
  label?: string;
  count?: string | number | ReactNode;
  children: ReactNode;
  modalSize?: string | number;
  cardKey?: string | number;
};

/** A deck's card back; clicking it opens the deck list on the system modal frame. */
export function CardbackModal({
  imageSrc,
  alt,
  title,
  label = title,
  count = 0,
  children,
  modalSize = 620,
  cardKey,
}: CardbackModalProps) {
  const [opened, setOpened] = useState(false);
  const countLine =
    typeof count === "number" || typeof count === "string" ? t("{count} in deck", { count }) : null;

  return (
    <>
      <Stack className={styles.trigger} onClick={() => setOpened(true)}>
        <Cardback key={cardKey} src={imageSrc} alt={alt} count={count} label={label} />
      </Stack>
      <AppModal
        opened={opened}
        onClose={() => setOpened(false)}
        size={modalSize}
        title={
          <span className={styles.titleBlock}>
            {title}
            {countLine && <small className={styles.subline}>{countLine}</small>}
          </span>
        }
      >
        {children}
      </AppModal>
    </>
  );
}
