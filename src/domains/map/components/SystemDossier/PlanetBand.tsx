import { useState, type ReactNode } from "react";
import { Image, Popover, UnstyledButton } from "@/ds";
import cx from "clsx";
import InfluenceIcon from "@/shared/ui/InfluenceIcon";
import { TechSkipIcon, type TechType } from "@/shared/ui/TechSkipIcon";
import { PlanetTraitIcon } from "@/shared/ui/PlanetTraitIcon";
import {
  mergePlanetTraits,
  type PlanetTrait,
} from "@/entities/game/planetTraits";
import { cdnImage } from "@/entities/data/cdnImage";
import { RESOURCE_IMAGE } from "@/entities/data/uiImages";
import { getPlanetData } from "@/entities/lookup/planets";
import { getAttachmentData } from "@/entities/lookup/attachments";
import { getAttachmentModifiers } from "@/entities/game/planets";
import type { Tile, TilePlanet } from "@/entities/game/types";
import { useGameData } from "@/state/useGameContext";
import { t } from "@/i18n";
import { getSpecialtyName, getTraitsLabel } from "@/i18n/planetTerms";
import { buildGroundBattleUrl } from "./battleCalcLink";
import { summarizeZone } from "./fleetMath";
import { anomaliesInOrNextTo } from "@/entities/game/anomalies";
import {
  arrangeZone,
  Balance,
  CalcLink,
  ControlPill,
  ForceRow,
} from "./ForceRow";
import { PickedBattleActions } from "./PickedBattle";
import type { FactionHelpers } from "./useFactionHelpers";
import styles from "./SystemDossier.module.css";

export type PlanetData = NonNullable<ReturnType<typeof getPlanetData>>;

export function EconomicFigure({
  icon,
  value,
  bonus,
}: {
  icon: ReactNode;
  value: number;
  bonus: number;
}) {
  return (
    <span className={styles.figure}>
      {icon}
      <span>
        {value}
        {bonus !== 0 && (
          <em className={styles.bonus}>
            {bonus > 0 ? "+" : ""}
            {bonus}
          </em>
        )}
      </span>
    </span>
  );
}

function planetTraits(planet: PlanetData): PlanetTrait[] {
  if (planet.planetTypes?.length) return mergePlanetTraits(planet.planetTypes);
  return mergePlanetTraits(planet.planetType ? [planet.planetType] : null);
}

/** The trait icon names the planet type when clicked or tapped. */
function TraitBadge({ traits }: { traits: PlanetTrait[] }) {
  const [opened, setOpened] = useState(false);
  const label = getTraitsLabel(traits);
  return (
    <Popover opened={opened} onChange={setOpened} position="top" withArrow>
      <Popover.Target>
        <UnstyledButton
          className={styles.traitButton}
          aria-label={label}
          aria-haspopup="dialog"
          onClick={() => setOpened(!opened)}
        >
          <PlanetTraitIcon traits={traits} size={16} />
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown p="xs" className={styles.traitLabel}>
        {label}
      </Popover.Dropdown>
    </Popover>
  );
}

/** The legendary ability is shown in its own row, so it is not flagged here. */
function attachmentEffects(
  data: NonNullable<ReturnType<typeof getAttachmentData>>,
): string {
  return [
    data.resourcesModifier ? t("+{count}R", { count: data.resourcesModifier }) : null,
    data.influenceModifier ? t("+{count}I", { count: data.influenceModifier }) : null,
    data.techSpeciality?.length
      ? data.techSpeciality.map(getSpecialtyName).join("/")
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function AttachmentList({ attachments }: { attachments: string[] }) {
  if (attachments.length === 0) return null;
  return (
    <div className={styles.attachments}>
      {attachments.map((attachmentId, index) => {
        const data = getAttachmentData(attachmentId);
        if (!data) return null;
        const effects = attachmentEffects(data);
        return (
          <span key={`${attachmentId}-${index}`} className={styles.attachment}>
            <img src={cdnImage(`/attachment_token/${data.imagePath}`)} alt="" />
            {data.name ?? attachmentId}
            {effects && <em>{effects}</em>}
          </span>
        );
      })}
    </div>
  );
}

function LegendaryAbility({ planet }: { planet: PlanetData }) {
  if (!planet.legendaryAbilityText) return null;
  return (
    <div className={styles.legend}>
      <span className={styles.legendTag}>
        <span className={styles.legendCore}>
          <img src={cdnImage("/planet_cards/pc_legendary_rdy.png")} alt="" />
        </span>
        {planet.legendaryAbilityName ?? t("Legendary ability")}
      </span>
      <p>{planet.legendaryAbilityText}</p>
    </div>
  );
}

/**
 * One planet read as a band of the scan: name, economics and defences in the
 * header with the ground balance, then the forces on the surface.
 */
export function PlanetBand({
  planetId,
  planetTile,
  tile,
  helpers,
  attacker,
}: {
  planetId: string;
  planetTile: TilePlanet;
  tile: Tile;
  helpers: FactionHelpers;
  attacker: string | null;
}) {
  const gameData = useGameData();
  const planet = getPlanetData(planetId);
  if (!planet) return null;

  /* Everything on the planet shows in the rack, but only ground forces count
     in the combat math. */
  const summaries = summarizeZone(
    planetTile.unitsByFaction,
    helpers.playerFor,
    (unit) => unit.isGroundForce,
    anomaliesInOrNextTo(tile, gameData?.tiles),
  );
  const { ordered, sides, roleOf } = arrangeZone(
    summaries,
    (s) => s.rows.some((row) => row.unit.isGroundForce),
    attacker,
    planetTile.controlledBy,
    true,
  );
  const defender = sides?.defender.faction ?? ordered[0]?.faction;
  const calcUrl = defender
    ? buildGroundBattleUrl(
        tile,
        planetTile,
        defender,
        helpers.playerFor,
        attacker,
        gameData?.tiles,
      )
    : null;
  const bonus = getAttachmentModifiers(planetTile.attachments ?? []);
  const traits = planetTraits(planet);

  return (
    <section className={styles.zone} data-z="ground">
      <header className={styles.zoneHead}>
        <span className={styles.alt}>
          {traits.length > 0 && <TraitBadge traits={traits} />}
          {planet.name}
        </span>
        <span
          className={cx(
            styles.vals,
            planetTile.exhausted && styles.valsExhausted,
          )}
        >
          <EconomicFigure
            icon={<Image src={RESOURCE_IMAGE} w={13} h={13} />}
            value={planet.resources}
            bonus={bonus.resources}
          />
          <EconomicFigure
            icon={<InfluenceIcon size={13} />}
            value={planet.influence}
            bonus={bonus.influence}
          />
          {planetTile.techSpecialties?.map((specialty, index) => (
            <TechSkipIcon
              key={`${specialty}-${index}`}
              techType={specialty.toLowerCase() as TechType}
              size={14}
            />
          ))}
        </span>
        {planetTile.planetaryShield && (
          <span className={styles.tag}>{t("Shield")}</span>
        )}
        {planetTile.exhausted && (
          <span className={cx(styles.tag, styles.tagWarn)}>{t("Exhausted")}</span>
        )}
        <span className={styles.headEnd}>
          <Balance sides={sides} helpers={helpers} />
          {!sides && (
            <ControlPill
              faction={planetTile.controlledBy}
              displayName={helpers.displayName}
            />
          )}
          <CalcLink
            url={calcUrl}
            title={t("Ground combat on {planet} in the battle calculator", {
              planet: planet.name,
            })}
          />
        </span>
      </header>
      {ordered.map((summary) => (
        <ForceRow
          key={summary.faction}
          summary={summary}
          helpers={helpers}
          tilePosition={tile.position}
          role={roleOf(summary.faction)}
          actions={
            <PickedBattleActions
              tile={tile}
              planetId={planetId}
              faction={summary.faction}
              helpers={helpers}
            />
          }
        />
      ))}
      <AttachmentList attachments={planetTile.attachments ?? []} />
      <LegendaryAbility planet={planet} />
    </section>
  );
}
