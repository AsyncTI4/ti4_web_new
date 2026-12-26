import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import WidgetBot from "@widgetbot/react-embed";
import { IconBrandDiscordFilled } from "@tabler/icons-react";
import { Button } from "@/ds";
import { cdnImage } from "@/entities/data/cdnImage";
import type { useCommunityStats } from "@/api/useCommunityStats";
import { Tech } from "@/domains/player/components/Tech/Tech";
import { GameLaneTable, type LaneGame } from "@/domains/dashboard/GameLanes";
import { getLocale, msg, t, tn, tx } from "@/i18n";
import classes from "./LandingPage.module.css";

type CommunityStatsQuery = ReturnType<typeof useCommunityStats>;

const DISCORD_INVITE = "https://discord.gg/asyncti4";
const SHOWCASE_GAME = "pbd19460";

const SHOWCASE_FACTIONS = [
  "hacan", "sol", "letnev", "jolnar", "xxcha", "sardakk", "arborec", "mentak",
  "naalu", "nekro", "muaat", "yin", "ghost", "l1z1x", "saar", "winnu",
  "yssaril", "argent", "mahact", "nomad", "bentor", "celdauri", "cheiran",
  "edyn", "ghemina", "gledge", "kolume", "kyro", "nokar", "tnelis", "vaden",
  "zelian",
];

const HOW_IT_WORKS = [
  {
    title: msg("Play at your pace"),
    body: msg("Take your turn whenever you have a few minutes. Nobody has to line up schedules across time zones, and nobody sits at a table all day."),
  },
  {
    title: msg("The bot runs the rules"),
    body: msg("Buttons and slash commands in Discord move your units, resolve combat and track your faction's cards and tokens."),
  },
  {
    title: msg("The board stays current"),
    body: msg("Every command redraws the map. Check it here or in Discord: units, control and scores are always up to date."),
  },
  {
    title: msg("Mistakes can be undone"),
    body: msg("Undo a wrong click. Game masters can also edit the game state directly, so house rules and odd edge cases still work."),
  },
];

const STAT_FACTS = [
  { key: "activeGames", label: msg("Games running") },
  { key: "players", label: msg("Players") },
  { key: "gamesCompleted", label: msg("Games finished") },
] as const;

const FALLBACK_FACTS = [
  { value: msg("Free"), label: msg("To play") },
  { value: msg("Any hour"), label: msg("Take your turn") },
  { value: msg("Live"), label: msg("Web board") },
];

function DiscordInvite({ children }: { children: ReactNode }) {
  return (
    <Button
      component="a"
      href={DISCORD_INVITE}
      target="_blank"
      rel="noopener noreferrer"
      variant="filled"
      color="var(--ds-discord)"
      size="lg"
      leftSection={<IconBrandDiscordFilled size={16} />}
    >
      {children}
    </Button>
  );
}

function SectionHead({ title, lede }: { title: string; lede?: string }) {
  return (
    <div className={classes.sectionHead}>
      <h2 className={classes.h2}>{title}</h2>
      {lede && <p className={classes.sectionLede}>{lede}</p>}
    </div>
  );
}

function HeroFacts({ query }: { query: CommunityStatsQuery }) {
  if (query.isError) {
    return (
      <div className={classes.facts}>
        {FALLBACK_FACTS.map((fact, index) => (
          <span key={index} className={classes.fact}>
            <b>{t(fact.value)}</b>
            <small className={classes.factLabel}>{t(fact.label)}</small>
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className={classes.facts}>
      {STAT_FACTS.map(({ key, label }) => (
        <span key={key} className={classes.fact}>
          <b>{query.data?.[key].toLocaleString(getLocale()) ?? "—"}</b>
          <small className={classes.factLabel}>{t(label)}</small>
        </span>
      ))}
    </div>
  );
}

function LiveBoard() {
  return (
    <figure className={classes.board} aria-label={t("A live game board")}>
      <div className={classes.boardBar}>
        <span className={classes.liveDot} aria-hidden="true" />
        <span>{t("Live board · {SHOWCASE_GAME}", { SHOWCASE_GAME })}</span>
        <Link to={`/game/${SHOWCASE_GAME}`}>{t("Open game")}</Link>
      </div>
      <iframe
        className={classes.boardFrame}
        src={`/embed/${SHOWCASE_GAME}/map-only?sidebar=none`}
        title={t("Live board for {SHOWCASE_GAME}", { SHOWCASE_GAME })}
        loading="lazy"
      />
      <Link to={`/game/${SHOWCASE_GAME}`} className={classes.boardOpen}>
        {t("Open the live board")}
      </Link>
    </figure>
  );
}

export function HeroSection({ query }: { query: CommunityStatsQuery }) {
  return (
    <section className={classes.hero} aria-label={t("Async Twilight Imperium")}>
      <div className={`${classes.inner} ${classes.heroGrid}`}>
        <div className={classes.heroCopy}>
          <span className={classes.label}>{t("Play-by-Discord · Twilight Imperium 4e")}</span>
          <h1 className={classes.headline}>{t("The galaxy waits for your move.")}</h1>
          <p className={classes.lede}>
            {t("Full games of Twilight Imperium, played asynchronously through Discord. A bot keeps the rules, and the board on this site updates with every command.")}
          </p>
          <div className={classes.ctas}>
            <DiscordInvite>{t("Join the Discord")}</DiscordInvite>
            <Button component={Link} to="/games" variant="default" size="lg">
              {t("Watch a live game")}
            </Button>
          </div>
          <HeroFacts query={query} />
          <span className={classes.fanNote}>{t("A free fan project for Twilight Imperium™.")}</span>
        </div>
        <LiveBoard />
      </div>
    </section>
  );
}

export function FactionStrip() {
  return (
    <div className={classes.strip} aria-hidden="true">
      <div className={classes.stripInner}>
        {SHOWCASE_FACTIONS.map((faction) => (
          <img
            key={faction}
            src={cdnImage(`/factions/${faction}.png`)}
            alt=""
            loading="lazy"
            className={classes.stripIcon}
          />
        ))}
      </div>
    </div>
  );
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className={classes.section} aria-label={t("How it works")}>
      <div className={classes.inner}>
        <SectionHead
          title={t("A full game, a few minutes at a time")}
          lede={t("A game usually runs for weeks. Each turn happens in your game's Discord channel, whenever it suits you.")}
        />
        <div className={classes.how}>
          <ol className={classes.steps}>
            {HOW_IT_WORKS.map((item, index) => (
              <li key={index} className={classes.step}>
                <span className={classes.stepNum}>{String(index + 1).padStart(2, "0")}</span>
                <h3 className={classes.cardTitle}>{t(item.title)}</h3>
                <p className={classes.cardBody}>{t(item.body)}</p>
              </li>
            ))}
          </ol>
          <figure className={classes.shot}>
            <img src="/discord.png" alt={t("A game channel in Discord with the bot's turn buttons")} loading="lazy" />
            <figcaption>{t("A game channel: the bot posts the state, you press buttons to act.")}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function MapSpecimen() {
  const cells = ["a", "", "c", "", "b", "", "a", "", "", "c", "b", "", "a", "a", ""];
  return (
    <div className={classes.specimen} aria-hidden="true">
      <div className={classes.specimenHex}>
        {cells.map((c, index) => (
          <i key={index} data-c={c || undefined} />
        ))}
      </div>
    </div>
  );
}

function TechSpecimen() {
  return (
    <div className={`${classes.specimen} ${classes.techs}`}>
      <Tech techId="gd" />
      <Tech techId="st" />
      <Tech techId="ps" />
    </div>
  );
}

function TurnSpecimen() {
  return (
    <div className={classes.specimen} aria-hidden="true">
      <div className={classes.specimenRow}>
        <b>pbd16664</b> <span className={classes.specimenYou}>{t("Your turn")}</span>
      </div>
      <div className={classes.specimenRow}>
        <b>pbd17012</b> {t("Waiting on the table")}
      </div>
      <div className={classes.specimenRow}>
        <b>pbd16502</b> {t("Waiting on the table")}
      </div>
    </div>
  );
}

const FEATURES = [
  {
    title: msg("The live board"),
    body: msg("Zoom the map, check who controls what, and open any system to see the units in it."),
    specimen: <MapSpecimen />,
  },
  {
    title: msg("Every player's area"),
    body: msg("Tech, planets, leaders, objectives and promissory notes for each seat, laid out so you can compare them at a glance."),
    specimen: <TechSpecimen />,
  },
  {
    title: msg("Your games in one place"),
    body: msg("Log in with Discord to see which of your games are waiting on you, plus your titles and badges."),
    specimen: <TurnSpecimen />,
  },
];

export function FeaturesSection() {
  return (
    <section className={classes.section} aria-label={t("On this site")}>
      <div className={classes.inner}>
        <SectionHead
          title={t("Everything the table can see")}
          lede={t("Discord is where you play. This site is where you read the game.")}
        />
        <div className={classes.features}>
          {FEATURES.map((feature, index) => (
            <article key={index} className={classes.feature}>
              {feature.specimen}
              <h3 className={classes.cardTitle}>{t(feature.title)}</h3>
              <p className={classes.cardBody}>{t(feature.body)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GamesInProgressSection({ query }: { query: CommunityStatsQuery }) {
  const failed = query.isError || (!query.isLoading && !query.data);
  const games: LaneGame[] = (query.data?.gamesInProgress ?? []).map((game) => ({
    id: game.id,
    title: game.name,
    href: `/game/${game.id}`,
    seats: game.factions.map((faction) => ({ key: faction, faction })),
    round: t("R{round}", { round: game.round }),
    clock: { kind: "quiet", label: t("First to {vpTarget} VP", { vpTarget: game.vpTarget }) },
    last: t("Watch"),
  }));

  return (
    <section className={classes.section} aria-label={t("Games in progress")}>
      <div className={classes.inner}>
        <div className={classes.sectionHeadRow}>
          <SectionHead
            title={t("Games in progress")}
            lede={t("Open any game to see its board and scores. You don't need an account to watch.")}
          />
          {query.data && (
            <span className={`${classes.meta} ${classes.live}`}>
              {tn(
                query.data.activeGames,
                "{count} game running",
                "{count} games running",
              )}
            </span>
          )}
        </div>
        <GameLaneTable
          label={t("Games in progress")}
          loading={query.isLoading}
          games={games}
          columns={{ seats: t("Factions"), clock: t("Target"), last: "" }}
          empty={
            failed
              ? { title: t("Live games didn't load"), body: t("Try again in a moment.") }
              : { title: t("No public games to show right now") }
          }
        />
      </div>
    </section>
  );
}

export function CommunitySection() {
  return (
    <section className={classes.section} aria-label={t("Community")}>
      <div className={classes.inner}>
        <SectionHead
          title={t("Come and say hello")}
          lede={t("We run 32-player mega games, odd mods like Rotato Potato (the map rings turn every round) and plenty of homebrew. Talk strategy, find a game, or watch.")}
        />
        <div className={classes.widget}>
          <WidgetBot
            server="943410040369479690"
            channel="1025083568839471165"
            width="100%"
            height="560px"
          />
        </div>
        <div className={classes.ctas} style={{ marginTop: 16 }}>
          <DiscordInvite>{t("Join the Discord")}</DiscordInvite>
        </div>
      </div>
    </section>
  );
}

export function BanAppealsSection() {
  return (
    <section className={classes.inner} aria-label={t("Server ban appeals")}>
      <div className={classes.appeals}>
        <div className={classes.appealsText}>
          <h2 className={classes.cardTitle}>{t("Server ban appeals")}</h2>
          <p className={classes.appealsBody}>
            {tx(
              "Banned from the {server} and think it was a mistake? Send an appeal and the mod team will reply. This form is not for bug reports or game support.",
              {
                server: (
                  <a
                    href={DISCORD_INVITE}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("AsyncTI4 Discord server")}
                  </a>
                ),
              },
            )}
          </p>
        </div>
        <Button
          component="a"
          href="https://forms.gle/o5D9JoXTbxpXEQfT9"
          target="_blank"
          rel="noopener noreferrer"
          variant="default"
        >
          {t("Submit a ban appeal")}
        </Button>
      </div>
    </section>
  );
}
