import { LeaderPortraitImage } from "@/shared/ui/LeaderPortraitImage";
import { getLeaderById } from "@/entities/lookup/leaders";
import { getLeaderTypeName } from "@/i18n/leaderTypes";
import { DetailsCard } from "@/shared/ui/DetailsCard";
import { getLeaderPortraitUrl } from "@/entities/lookup/leaderPortraits";
import { useIsTwilightsFallMode } from "@/hooks/useIsTwilightsFallMode";
import { t } from "@/i18n";

type Props = {
  leaderId: string;
};

export function LeaderDetailsCard({ leaderId }: Props) {
  const leaderData = getLeaderById(leaderId);
  const isTwilightsFallMode = useIsTwilightsFallMode();

  if (!leaderData) return null;

  const displayName =
    (isTwilightsFallMode && leaderData.tfName) || leaderData.name;
  const displayTitle =
    (isTwilightsFallMode && leaderData.tfTitle) || leaderData.title;
  const displayAbilityWindow =
    (isTwilightsFallMode && leaderData.tfAbilityWindow) ||
    leaderData.abilityWindow;
  const displayAbilityText =
    (isTwilightsFallMode && leaderData.tfAbilityText) || leaderData.abilityText;

  const portrait = getLeaderPortraitUrl(leaderId) ? (
    <DetailsCard.Icon
      shape="leader"
      icon={<LeaderPortraitImage leaderId={leaderId} />}
    />
  ) : undefined;

  return (
    <DetailsCard width={340} color="green">
      <DetailsCard.Title
        title={displayName}
        type={getLeaderTypeName(leaderData.type)}
        meta={[displayTitle]}
        icon={portrait}
      />
      {leaderData.unlockCondition && (
        <DetailsCard.Section
          title={t("Unlocks")}
          content={leaderData.unlockCondition}
        />
      )}
      <DetailsCard.Section
        title={displayAbilityWindow}
        content={displayAbilityText}
      />
    </DetailsCard>
  );
}
