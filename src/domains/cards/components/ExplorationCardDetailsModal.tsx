import { getExploration } from "@/entities/lookup/explorations";
import { processCardData, createCardSections } from "@/domains/cards/model/cardDataProcessor";
import { CardDetailsModal } from "@/domains/cards/components/CardDetailsModal/CardDetailsModal";
import { t } from "@/i18n";

type ExplorationCardDetailsModalProps = {
  deck: string[];
  discard: string[];
  deckLabel?: string;
  discardLabel?: string;
  /** Signal colour of the deck, as a space-separated rgb triplet token. */
  tone?: string;
};

export function ExplorationCardDetailsModal({
  deck,
  discard,
  deckLabel = t("Deck"),
  discardLabel = t("Discard"),
  tone,
}: ExplorationCardDetailsModalProps) {
  const sections = createCardSections(
    processCardData(deck, getExploration, "percentage"),
    processCardData(discard, getExploration, "alphanumeric"),
    deck,
    discard,
    deckLabel,
    discardLabel,
  );

  return <CardDetailsModal sections={sections} tone={tone} />;
}
