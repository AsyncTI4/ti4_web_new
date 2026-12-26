import { Image } from "@/ds";
import InfluenceIcon from "@/shared/ui/InfluenceIcon";
import { cdnImage } from "@/entities/data/cdnImage";
import { RESOURCE_IMAGE } from "@/entities/data/uiImages";
import { getFactionImage, getFactionName } from "@/entities/lookup/factions";
import { PlanetTraitIcon } from "@/shared/ui/PlanetTraitIcon";
import { TechSkipIcon, TechType } from "@/shared/ui/TechSkipIcon";
import { type Message, msg, t, tn } from "@/i18n";
import { getSpecialtyName } from "@/i18n/planetTerms";
import { PlanetActionCardsSection } from "../PlanetAbilityDetailsCard/PlanetActionCardsSection";
import { getPlanetData } from "@/entities/lookup/planets";
import { getAttachmentData } from "@/entities/lookup/attachments";
import { getAttachmentModifiers } from "@/entities/game/planets";
import { DetailsCard, type DetailsCardColor } from "@/shared/ui/DetailsCard";
import { TilePlanet } from "@/entities/game/types";
import classes from "./PlanetDetailsCard.module.css";

type Props = {
  planetId: string;
  planetTile?: TilePlanet;
};

type PlanetData = NonNullable<ReturnType<typeof getPlanetData>>;
type Trait = "cultural" | "hazardous" | "industrial";

const PLANET_TYPE_LABEL: Partial<Record<string, Message>> = {
  CULTURAL: msg("Cultural"),
  HAZARDOUS: msg("Hazardous"),
  INDUSTRIAL: msg("Industrial"),
  FACTION: msg("Faction homeworld"),
  MR: msg("Mecatol Rex"),
};

const TRAIT_COLOR: Record<string, DetailsCardColor> = {
  CULTURAL: "blue",
  HAZARDOUS: "red",
  INDUSTRIAL: "green",
  MR: "gold",
};

const TRAITS = ["cultural", "hazardous", "industrial"];

function signed(value: number) {
  return `${value > 0 ? "+" : ""}${value}`;
}

function PlanetGlyph({ planet }: { planet: PlanetData }) {
  if (planet.planetType === "FACTION" && planet.factionHomeworld) {
    return <Image src={getFactionImage(planet.factionHomeworld)} alt="" />;
  }
  const trait = planet.planetType?.toLowerCase();
  if (!trait || !TRAITS.includes(trait)) return null;
  return <PlanetTraitIcon trait={trait as Trait} size={26} />;
}

function Bonus({ value }: { value: number }) {
  if (value === 0) return null;
  return <em>{signed(value)}</em>;
}

function AttachmentRow({ attachmentId }: { attachmentId: string }) {
  const data = getAttachmentData(attachmentId);
  if (!data) return null;
  const skips = data.techSpeciality?.length
    ? data.techSpeciality.map(getSpecialtyName).join(", ")
    : null;

  return (
    <div className={classes.attachment}>
      <img src={cdnImage(`/attachment_token/${data.imagePath}`)} alt="" />
      <span className={classes.attachmentName}>{data.name || attachmentId}</span>
      <span className={classes.attachmentMods}>
        {data.resourcesModifier ? (
          <span>
            <Image src={RESOURCE_IMAGE} alt={t("Resources")} w={12} h={12} />+
            {data.resourcesModifier}
          </span>
        ) : null}
        {data.influenceModifier ? (
          <span>
            <InfluenceIcon size={12} />+{data.influenceModifier}
          </span>
        ) : null}
        {skips && <span>{t("{specialty} skip", { specialty: skips })}</span>}
      </span>
    </div>
  );
}

export function PlanetDetailsCard({ planetId, planetTile }: Props) {
  const planetData = getPlanetData(planetId);
  if (!planetData) return null;

  const attachments = planetTile?.attachments ?? [];
  const modifiers = getAttachmentModifiers(attachments);
  const techSpecialties = [
    ...(planetData.techSpecialties || []),
    ...modifiers.techSpecialties,
  ];
  const planetType = planetData.planetType ?? "";
  const glyph = <PlanetGlyph planet={planetData} />;

  const facts = [
    {
      key: "res",
      icon: <Image src={RESOURCE_IMAGE} alt="" w={18} h={18} />,
      value: planetData.resources,
      bonus: <Bonus value={modifiers.resources} />,
      label: tn(planetData.resources, "resource", "resources"),
    },
    {
      key: "inf",
      icon: <InfluenceIcon size={18} />,
      value: planetData.influence,
      bonus: <Bonus value={modifiers.influence} />,
      label: t("influence"),
    },
    ...(techSpecialties.length > 0
      ? [
          {
            key: "skip",
            icon: (
              <span className={classes.skips}>
                {techSpecialties.map((specialty, index) => (
                  <TechSkipIcon
                    key={`${specialty}-${index}`}
                    techType={specialty.toLowerCase() as TechType}
                    size={16}
                  />
                ))}
              </span>
            ),
            label: t("skip"),
          },
        ]
      : []),
  ];

  return (
    <DetailsCard width={340} color={TRAIT_COLOR[planetType] ?? "none"}>
      <DetailsCard.Title
        title={planetData.name}
        type={t(PLANET_TYPE_LABEL[planetType] ?? (planetType || msg("Planet")))}
        meta={[
          planetTile?.controlledBy && getFactionName(planetTile.controlledBy),
        ]}
        icon={<DetailsCard.Icon shape="planet" icon={glyph} />}
      />
      <DetailsCard.Facts facts={facts} />
      {planetData.legendaryAbilityText && (
        <DetailsCard.Section
          title={
            <span className={classes.legendary}>
              <Image
                src={cdnImage("/planet_cards/pc_legendary_rdy.png")}
                alt=""
                w={14}
                h={14}
              />
              {planetData.legendaryAbilityName ?? t("Legendary ability")}
            </span>
          }
          content={planetData.legendaryAbilityText}
        />
      )}
      {attachments.length > 0 && (
        <DetailsCard.Section
          title={t("Attachments")}
          content={
            <div className={classes.attachments}>
              {attachments.map((attachmentId, index) => (
                <AttachmentRow key={`${attachmentId}-${index}`} attachmentId={attachmentId} />
              ))}
            </div>
          }
        />
      )}
      <PlanetActionCardsSection actionCards={planetTile?.actionCards} />
      {planetData.flavourText && (
        <DetailsCard.Flavor quiet>
          {planetData.flavourText.replace(/^\*+|\*+$/g, "").trim()}
        </DetailsCard.Flavor>
      )}
    </DetailsCard>
  );
}
