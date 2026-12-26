import { IconScale } from "@tabler/icons-react";
import { LawInPlay } from "@/entities/data/types";
import { getFactionName } from "@/entities/lookup/factions";
import { CircularFactionIcon } from "@/shared/ui/CircularFactionIcon";
import { DetailsCard } from "@/shared/ui/DetailsCard";
import { t } from "@/i18n";
import styles from "./cardText.module.css";

type Props = {
  law: LawInPlay;
};

function present(text: string | null | undefined): text is string {
  return !!text && text.trim().length > 0;
}

export function LawDetailsCard({ law }: Props) {
  return (
    <DetailsCard width={340} color="purple">
      <DetailsCard.Title
        title={law.name}
        type={t(law.type || "Law")}
        meta={[t("In play")]}
        icon={
          <DetailsCard.Icon shape="round" icon={<IconScale stroke={1.6} />} />
        }
      />
      <DetailsCard.Section
        title={t("Effect")}
        content={
          <div className={styles.lines}>
            <p>{law.text1}</p>
            {present(law.text2) && <p>{law.text2}</p>}
          </div>
        }
      />
      {present(law.mapText) && law.mapText !== law.text1 && (
        <DetailsCard.Section title={t("Ongoing effect")} content={law.mapText} />
      )}
      {law.electedFaction && (
        <DetailsCard.Section
          title={t("Elected")}
          content={
            <span className={styles.elected}>
              <CircularFactionIcon faction={law.electedFaction} size={22} />
              {getFactionName(law.electedFaction)}
            </span>
          }
        />
      )}
    </DetailsCard>
  );
}
