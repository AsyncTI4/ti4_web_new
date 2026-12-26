import { getAbility, getAbilityKind } from "@/entities/lookup/abilities";
import { DetailsCard } from "@/shared/ui/DetailsCard";
import { t } from "@/i18n";
import { getFactionName } from "@/entities/lookup/factions";
import { ABILITY_KIND_LABEL, AbilityMark } from "./AbilityMark";

type Props = {
  abilityId: string;
};

export function AbilityDetailsCard({ abilityId }: Props) {
  const ability = getAbility(abilityId);

  if (!ability) return null;

  const kind = getAbilityKind(ability);

  return (
    <DetailsCard width={340} color="violet">
      <DetailsCard.Title
        title={ability.name}
        type={t(ABILITY_KIND_LABEL[kind])}
        meta={[getFactionName(ability.faction)]}
        icon={
          <DetailsCard.Icon shape="round" icon={<AbilityMark kind={kind} />} />
        }
      />
      {ability.permanentEffect && (
        <DetailsCard.Section
          title={t("Permanent effect")}
          content={ability.permanentEffect}
        />
      )}
      {ability.window && (
        <DetailsCard.Section title={t("Timing")} content={ability.window} />
      )}
      {ability.windowEffect && (
        <DetailsCard.Section title={t("Effect")} content={ability.windowEffect} />
      )}
    </DetailsCard>
  );
}
