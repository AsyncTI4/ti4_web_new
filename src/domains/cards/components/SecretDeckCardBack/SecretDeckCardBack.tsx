import { cdnImage } from "@/entities/data/cdnImage";
import { SecretDeckDetailsCard } from "@/domains/cards/components/SecretDeckDetailsCard";
import { CardbackModal } from "@/shared/ui/CardbackModal";
import { t } from "@/i18n";

type Props = {
  deck: string[];
  discard: string[];
};

export function SecretDeckCardBack({ deck, discard }: Props) {
  return (
    <CardbackModal
      imageSrc={cdnImage("/player_area/cardback_secret.jpg")}
      alt={t("secret objectives")}
      title={t("Not scored secrets")}
      label={t("Secret Objectives")}
      count={deck.length}
    >
      <SecretDeckDetailsCard deck={deck} discard={discard} />
    </CardbackModal>
  );
}
