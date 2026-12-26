import { useParams } from "react-router-dom";
import { Center, Stack, Text, Container } from "@/ds";
import { IconBrandDiscordFilled } from "@tabler/icons-react";
import MapUI from "@/pages/image-map/MapUI";
import { useFrogMap } from "@/domains/image-map/hooks/useFrogMap";
import { useUser } from "@/api/auth/useUser";
import { DiscordAuthButton } from "@/domains/auth/DiscordLogin";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { t } from "@/i18n";

function FrogGamePage() {
  const params = useParams<{ discordid: string; mapid: string }>();
  useDocumentTitle(
    params.mapid ? `${params.mapid} - | AsyncTI4` : null,
    "AsyncTI4",
  );
  const frogMap = useFrogMap(params.discordid, params.mapid);
  const imageUrl = frogMap?.data;
  const { user } = useUser();

  const isOwner = user?.id === params.discordid;

  if (!isOwner) {
    return (
      <Center h="100vh">
        <Container size="sm">
          <Stack align="center" gap="md">
            <Text size="xl">{t("You are not the owner of this map")}</Text>
            <Text size="xl">{t("Please log in with Discord to continue")}</Text>
            <DiscordAuthButton
              size="xl"
              leftSection={<IconBrandDiscordFilled />}
            >
              {t("Discord Login")}
            </DiscordAuthButton>
          </Stack>
        </Container>
      </Center>
    );
  }

  return (
    <MapUI
      gameId={params.mapid ?? ""}
      imageUrl={imageUrl}
      isError={frogMap.isError}
      error={frogMap.error}
    />
  );
}

export default FrogGamePage;
