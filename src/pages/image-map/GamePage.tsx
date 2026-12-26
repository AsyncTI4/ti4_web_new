import { useEffect } from "react";
import { usePlayerData, useWebDataPatcher } from "@/api/usePlayerData";
import { setGameLanguage, useLanguagePreference } from "@/i18n/language";
import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import MapUI from "@/pages/image-map/MapUI";
import { useMapImage } from "@/domains/image-map/hooks/useMapImage";
import { useGameSocket } from "@/api/useGameSocket";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

type GamePageProps = {
  onShowNewUI?: () => void;
};

function ImageMapLanguage({ gameId }: { gameId: string }) {
  const { data: language } = usePlayerData(gameId, {
    select: (data) => data.language ?? null,
  });
  useEffect(() => {
    if (language !== undefined) setGameLanguage(gameId, language ?? undefined);
  }, [gameId, language]);
  return null;
}

export function GamePage({ onShowNewUI }: GamePageProps) {
  const params = useParams<{ mapid: string }>();
  useDocumentTitle(
    params.mapid ? `${params.mapid} - | Async TI` : null,
    "Async TI",
  );

  const gameId = params.mapid;
  const { data: imageUrl, isError, error } = useMapImage(gameId);

  const queryClient = useQueryClient();

  const preference = useLanguagePreference();
  const patch = useWebDataPatcher(gameId ?? "");
  useGameSocket(
    gameId ?? "",
    () => {
      void queryClient.invalidateQueries({ queryKey: ["mapImage", gameId] });
      void queryClient.invalidateQueries({ queryKey: ["overlays", gameId] });
    },
    preference ? undefined : patch,
  );

  return (
    <>
      {gameId && !preference && <ImageMapLanguage gameId={gameId} />}
      <MapUI
        gameId={gameId ?? ""}
        imageUrl={imageUrl}
        isError={isError}
        error={error}
        onShowNewUI={onShowNewUI}
      />
    </>
  );
}
