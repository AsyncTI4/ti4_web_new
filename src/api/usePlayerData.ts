import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlayerDataResponse, GameStateMessage } from "@/entities/data/types";
import { useGameSocket } from "./useGameSocket";
import { useRef } from "react";
import { config } from "@/config";
import { authenticatedFetch } from "@/api/auth/authenticatedFetch";
import { getLocalUser } from "@/api/auth/useUser";
import { isFogOfWarGameId, useFogViewAs } from "./useFogViewAs";
import { redactFogTurn } from "./fogTurnRedaction";

// RFC 7386-style merge: null removes the key, arrays/scalars replace, objects recurse.
function deepMergePatch<T>(base: T, patch: unknown): T {
  if (patch === null || typeof patch !== "object" || Array.isArray(patch))
    return patch as T;
  const baseObj =
    base !== null && typeof base === "object" && !Array.isArray(base)
      ? (base as Record<string, unknown>)
      : {};
  const result: Record<string, unknown> = { ...baseObj };
  for (const [key, value] of Object.entries(
    patch as Record<string, unknown>
  )) {
    if (value === null) {
      delete result[key];
    } else {
      result[key] = deepMergePatch(result[key], value);
    }
  }
  return result as T;
}

/**
 * Carries the HTTP status through to the UI. A missing game and a busy bot need
 * different sentences, and a plain Error threw that distinction away.
 */
export class GameDataFetchError extends Error {
  readonly status: number;

  constructor(status: number, statusText: string) {
    super(`Failed to fetch player data: ${status} ${statusText}`);
    this.name = "GameDataFetchError";
    this.status = status;
  }
}

/*
 * Fog of War web data is fogged for whoever asks, so it goes out with the login
 * token; a GM can also ask for one seat's view. Other games stay anonymous.
 */
async function fetchPlayerData(
  gameId: string,
  viewAs: string | null
): Promise<PlayerDataResponse> {
  const query = viewAs ? `?viewAs=${encodeURIComponent(viewAs)}` : "";
  const url = `${config.api.gameDataUrl}/${gameId}/web-data${query}`;
  const response =
    isFogOfWarGameId(gameId) && getLocalUser()?.token
      ? await authenticatedFetch(url)
      : await fetch(url);
  if (!response.ok) {
    throw new GameDataFetchError(response.status, response.statusText);
  }
  return response.json() as Promise<PlayerDataResponse>;
}

export function usePlayerData<TData = PlayerDataResponse>(
  gameId: string,
  options?: { select?: (data: PlayerDataResponse) => TData }
) {
  const [requestedViewAs] = useFogViewAs();
  const viewAs = isFogOfWarGameId(gameId) ? requestedViewAs : null;
  return useQuery<PlayerDataResponse, Error, TData>({
    queryKey: viewAs ? ["playerData", gameId, viewAs] : ["playerData", gameId],
    queryFn: () => fetchPlayerData(gameId, viewAs),
    // A GM switching fog views keeps the current map up until the next one lands.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === gameId ? previous : undefined,
    // The socket streams patches into this document and refetches on
    // reconnect, so a mount never needs to refetch it.
    staleTime: Infinity,
    retry: false,
    // The cache keeps the raw document (socket patches merge into it); every
    // reader sees it with other seats' turns fogged out.
    select: (data) => {
      const fogged = redactFogTurn(data);
      return options?.select
        ? options.select(fogged)
        : (fogged as unknown as TData);
    },
  });
}

/**
 * Applies streamed merge patches to the full web-data document (the
 * ["playerData"] query). The server diffs the entire web payload, so every
 * consumer of that document — player areas, objectives, tiles, the game-state
 * panel — updates from this one stream. Give the handler to useGameSocket.
 */
export function useWebDataPatcher(gameId: string) {
  const queryClient = useQueryClient();
  const lastSeqRef = useRef<number | null>(null);

  return (msg: GameStateMessage) => {
    const key = ["playerData", gameId];
    const cached = queryClient.getQueryData<PlayerDataResponse>(key);

    if (msg.full) {
      queryClient.setQueryData(key, msg.patch as PlayerDataResponse);
      lastSeqRef.current = msg.seq;
      return;
    }
    if (
      cached !== undefined &&
      lastSeqRef.current !== null &&
      msg.seq === lastSeqRef.current + 1
    ) {
      queryClient.setQueryData(key, deepMergePatch(cached, msg.patch));
      lastSeqRef.current = msg.seq;
      return;
    }
    // Gap, seq reset, or delta before initial fetch: adopt seq as baseline and resync once.
    lastSeqRef.current = msg.seq;
    void queryClient.invalidateQueries({ queryKey: key });
  };
}

export function usePlayerDataSocket(gameId: string) {
  const { data, isLoading, isError, error, refetch } = usePlayerData(gameId);
  const queryClient = useQueryClient();
  const hasConnectedBefore = useRef(false);
  const hasSocketConnectedBefore = useRef(false);
  const onStateMessage = useWebDataPatcher(gameId);

  const { readyState, reconnect, isReconnecting } = useGameSocket(
    gameId,
    () => {
      if (!hasConnectedBefore.current) {
        hasConnectedBefore.current = true;
        return;
      }
      void refetch();
      void queryClient.invalidateQueries({
        queryKey: ["playerHand", gameId],
      });
    },
    onStateMessage,
    () => {
      if (!hasSocketConnectedBefore.current) {
        hasSocketConnectedBefore.current = true;
        return;
      }
      void queryClient.invalidateQueries({
        queryKey: ["playerData", gameId],
      });
    }
  );

  return {
    data,
    isLoading,
    isError,
    error,
    refetch,
    readyState,
    reconnect,
    isReconnecting,
  };
}
