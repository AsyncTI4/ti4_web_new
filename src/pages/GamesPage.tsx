import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { IconSearch } from "@tabler/icons-react";
import { Button, TextInput } from "@/ds";
import { useMaps } from "@/api/useMaps";
import { useCommunityStats } from "@/api/useCommunityStats";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { PageShell } from "@/layout/PageShell";
import { AuthPrompt } from "@/domains/auth/AuthPrompt";
import { useDashboard } from "@/domains/dashboard/hooks/useDashboard";
import { GameLaneTable, type LaneGame } from "@/domains/dashboard/GameLanes";
import { SectionHead } from "@/domains/dashboard/DashboardParts";
import {
  isFogOfWarGame,
  needsYou,
  sortForLanes,
  toLaneGame,
} from "@/domains/dashboard/dashboardLanes";
import type { DashboardGame } from "@/domains/dashboard/types";
import dash from "@/domains/dashboard/DashboardPage.module.css";
import { getLocale, type Message, msg, t, tn } from "@/i18n";
import classes from "./GamesPage.module.css";

const ID_PAGE = 120;

type Filter = "active" | "finished";

const FILTERS: { value: Filter; label: Message; match: (g: DashboardGame) => boolean }[] = [
  { value: "active", label: msg("Active"), match: (g) => g.isActive },
  { value: "finished", label: msg("Finished"), match: (g) => !g.isActive },
];

function YourGames() {
  const dashboardQuery = useDashboard();
  const [filter, setFilter] = useState<Filter>("active");

  if (dashboardQuery.isError && dashboardQuery.error?.status === 401) {
    return (
      <section className={classes.section} aria-label={t("Your games")}>
        <SectionHead title={t("Your games")} />
        <AuthPrompt
          compact
          title={t("Log in to see your seats")}
          body={t("Your games, whose turn it is and your VP in each one come from your Discord account.")}
          buttonLabel={t("Log in with Discord")}
        />
      </section>
    );
  }

  const games = (dashboardQuery.data?.games ?? []).filter((g) => !isFogOfWarGame(g));
  const waiting = games.filter(needsYou).length;
  const match = FILTERS.find((f) => f.value === filter)?.match ?? (() => true);

  return (
    <section className={classes.section} aria-label={t("Your games")}>
      <SectionHead
        title={t("Your games")}
        meta={dashboardQuery.data ? t("{waiting} waiting on you", { waiting }) : undefined}
      >
        <span className={dash.chips} role="group" aria-label={t("Filter games")}>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={dash.fchip}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {t(f.label)} <b>{games.filter(f.match).length}</b>
            </button>
          ))}
        </span>
      </SectionHead>
      <GameLaneTable
        label={t("Your games")}
        loading={dashboardQuery.isLoading}
        games={sortForLanes(games.filter(match)).map(toLaneGame)}
        empty={
          dashboardQuery.isError
            ? { title: t("Your games didn't load"), body: t("The game server didn't answer. Try again in a moment.") }
            : filter === "active"
              ? { title: t("No active games"), body: t("Sign up for a new game in the Discord server's game channels.") }
              : { title: t("No finished games yet") }
        }
      />
    </section>
  );
}

function LiveGames() {
  const statsQuery = useCommunityStats();
  const live: LaneGame[] = (statsQuery.data?.gamesInProgress ?? []).map((game) => ({
    id: game.id,
    title: game.name,
    href: `/game/${game.id}`,
    seats: game.factions.map((faction) => ({ key: faction, faction })),
    round: t("R{round}", { round: game.round }),
    clock: { kind: "quiet", label: t("First to {vpTarget} VP", { vpTarget: game.vpTarget }) },
    last: t("Watch"),
  }));
  const failed = statsQuery.isError || (!statsQuery.isLoading && !statsQuery.data);

  return (
    <section className={classes.section} aria-label={t("Live now")}>
      <SectionHead
        title={t("Live now")}
        meta={statsQuery.data ? tn(
                statsQuery.data.activeGames,
                "{count} game running",
                "{count} games running",
              ) : undefined}
      />
      <p className={classes.intro}>{t("A few games in progress right now. Anyone can open the board and watch.")}</p>
      <GameLaneTable
        label={t("Live games")}
        loading={statsQuery.isLoading}
        games={live}
        columns={{ seats: t("Factions"), clock: t("Target"), last: "" }}
        empty={
          failed
            ? { title: t("Live games didn't load"), body: t("Try again in a moment.") }
            : { title: t("No public games to show right now") }
        }
      />
    </section>
  );
}

function AllGames() {
  const mapsQuery = useMaps();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(ID_PAGE);

  const ids = useMemo(
    () =>
      (mapsQuery.data ?? [])
        .map((m) => m.MapName)
        .filter((name) => !name.includes("fow"))
        .sort((a, b) => a.localeCompare(b)),
    [mapsQuery.data],
  );

  if (mapsQuery.isLoading) return null;
  if (mapsQuery.isError) {
    return (
      <section className={classes.section} aria-label={t("All games")}>
        <SectionHead title={t("All games")} />
        <div className={classes.quiet}>{t("The game list didn't load. Try again later.")}</div>
      </section>
    );
  }
  if (ids.length === 0) return null;

  const needle = query.trim().toLowerCase();
  const matches = needle ? ids.filter((id) => id.toLowerCase().includes(needle)) : ids;

  return (
    <section className={classes.section} aria-label={t("All games")}>
      <SectionHead title={t("All games")} meta={tn(ids.length, "{count} game", "{count} games")}>
        <TextInput
          className={classes.search}
          size="xs"
          placeholder={t("Find a game id")}
          aria-label={t("Find a game id")}
          leftSection={<IconSearch size={13} />}
          value={query}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            setQuery(event.currentTarget.value);
            setLimit(ID_PAGE);
          }}
        />
      </SectionHead>
      {matches.length === 0 ? (
        <div className={classes.quiet}>{t('No game id contains "{query}".', { query })}</div>
      ) : (
        <div className={classes.ids}>
          {matches.slice(0, limit).map((id) => (
            <Link key={id} to={`/game/${id}`} className={classes.id}>
              {id}
            </Link>
          ))}
        </div>
      )}
      {matches.length > limit && (
        <Button
          className={classes.more}
          variant="default"
          size="xs"
          onClick={() => setLimit(limit + ID_PAGE * 4)}
        >
          {t("Show more ({count} left)", {
            count: (matches.length - limit).toLocaleString(getLocale()),
          })}
        </Button>
      )}
    </section>
  );
}

function GamesPage() {
  useDocumentTitle(t("Games · AsyncTI4"));

  return (
    <PageShell footer>
      <div className={classes.wrap}>
        <YourGames />
        <LiveGames />
        <AllGames />
      </div>
    </PageShell>
  );
}

export default GamesPage;
