import { cdnImage } from "@/entities/data/cdnImage";
import { RelicDeckDetailsCard } from "@/domains/cards/components/RelicDeckDetailsCard";
import { CardbackModal } from "@/shared/ui/CardbackModal";
import { t } from "@/i18n";

type Props = {
  deck: string[];
  discard: string[];
};

export function RelicDeckCardBack({ deck, discard }: Props) {
  return (
    <CardbackModal
      imageSrc={cdnImage("/player_area/cardback_relic.jpg")}
      alt={t("relics")}
      title={t("Relics")}
      count={deck.length}
    >
      <RelicDeckDetailsCard deck={deck} discard={discard} />
    </CardbackModal>
  );
}
