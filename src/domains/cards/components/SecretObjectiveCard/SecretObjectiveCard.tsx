import { getSecretObjectiveData } from "@/entities/lookup/secretObjectives";
import { DetailsCard } from "@/shared/ui/DetailsCard";
import { SecretObjectiveIcon } from "@/shared/ui/SecretObjectiveIcon";
import { t } from "@/i18n";
import { getPhaseLabel } from "@/i18n/phaseNames";

type Props = {
  secretId: string;
};

export function SecretObjectiveCard({ secretId }: Props) {
  const secretData = getSecretObjectiveData(secretId);

  if (!secretData) return null;

  return (
    <DetailsCard width={340} color="red">
      <DetailsCard.Title
        title={secretData.name}
        type={t("Secret objective")}
        meta={[getPhaseLabel(secretData.phase),
          t("{count} VP", { count: secretData.points }),
        ]}
        icon={
          <DetailsCard.Icon
            shape="secret"
            icon={<SecretObjectiveIcon size={30} />}
          />
        }
      />
      <DetailsCard.Section title={t("Objective")} content={secretData.text} />
    </DetailsCard>
  );
}
