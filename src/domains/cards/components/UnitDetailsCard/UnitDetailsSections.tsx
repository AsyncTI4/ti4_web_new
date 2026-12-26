import { Fragment, type ReactNode } from "react";
import { Box, Text, Stack, Group, Image } from "@/ds";
import { IconArrowRight } from "@tabler/icons-react";
import { cdnImage } from "@/entities/data/cdnImage";
import { TECH_PREREQ_ICON } from "@/entities/lookup/tech";
import type { Unit } from "@/entities/data/types";
import {
  modifiedCombatValue,
  type UnitModifierNote,
} from "@/entities/game/unitModifiers";
import { t } from "@/i18n";
import {
  DICE_ABILITIES,
  type AssimilatedAbility,
  type getUpgradeInfo,
  type InheritedAbilities,
} from "./unitAbilityLookups";
import styles from "./UnitDetailsCard.module.css";

type UpgradeInfo = NonNullable<ReturnType<typeof getUpgradeInfo>>;

function StatBox({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box ta="center" py={6} className={styles.statBox}>
      <Text c="gray.5" className={styles.statLabel} mb={2}>
        {label}
      </Text>
      <Text size="md" fw={700} c="white" className={styles.statValue}>
        {children}
      </Text>
    </Box>
  );
}

function ModifiedValue({
  base,
  modified,
}: {
  base: number;
  modified: number;
}) {
  if (modified === base) return base;
  return (
    <>
      <Text component="span" c="gray.6" td="line-through" fz="xs" mr={3}>
        {base}
      </Text>
      <Text component="span" c="green.4">
        {modified}
      </Text>
    </>
  );
}

function InheritedTag() {
  return (
    <Text size="xs" c="violet.4" className={styles.inheritedTag}>
      {t("inherited")}
    </Text>
  );
}

export function UnitStats({
  unit,
  bonusCombatDice,
  combatValueModifier,
  costModifier,
  moveModifier,
  capacityModifier,
}: {
  unit: Unit;
  bonusCombatDice?: number;
  combatValueModifier?: number;
  costModifier?: number;
  moveModifier?: number;
  capacityModifier?: number;
}) {
  const showDice = !!(unit.combatDieCount || bonusCombatDice);
  return (
    <Group gap={8}>
      <StatBox label={t("Cost")}>
        {unit.cost != null ? (
          <ModifiedValue
            base={unit.cost}
            modified={Math.max(0, unit.cost + (costModifier ?? 0))}
          />
        ) : (
          "—"
        )}
      </StatBox>
      <StatBox label={t("Combat")}>
        {unit.combatHitsOn != null ? (
          <>
            <ModifiedValue
              base={unit.combatHitsOn}
              modified={modifiedCombatValue(
                unit.combatHitsOn,
                combatValueModifier,
              )}
            />
            {showDice && (
              <Text
                component="span"
                c={bonusCombatDice ? "violet.4" : "gray.5"}
                fz="xs"
                ml={2}
              >
                ×{(unit.combatDieCount ?? 1) + (bonusCombatDice ?? 0)}
              </Text>
            )}
          </>
        ) : (
          "—"
        )}
      </StatBox>
      <StatBox label={t("Move")}>
        {unit.moveValue != null ? (
          <ModifiedValue
            base={unit.moveValue}
            modified={unit.moveValue + (moveModifier ?? 0)}
          />
        ) : (
          "—"
        )}
      </StatBox>
      <StatBox label={t("Capacity")}>
        {unit.capacityValue != null ? (
          <ModifiedValue
            base={unit.capacityValue}
            modified={unit.capacityValue + (capacityModifier ?? 0)}
          />
        ) : (
          "—"
        )}
      </StatBox>
    </Group>
  );
}

export function ModifierAttribution({ notes }: { notes: UnitModifierNote[] }) {
  if (notes.length === 0) return null;

  return (
    <Text size="xs" c="gray.5" className={styles.modifierAttribution}>
      {notes.map((note, index) => (
        <Fragment key={note.key}>
          {index > 0 && " · "}
          <Text component="span" c={note.tone === "violet" ? "violet.4" : "green.5"}>
            {note.text}
          </Text>
        </Fragment>
      ))}
    </Text>
  );
}

/** A direct child of the details card, which pads and rules it off. */
function CardSection({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

export function AbilitySection({ ability }: { ability?: string }) {
  if (!ability) return null;
  return (
    <CardSection>
      <Box>
        <Text mb={5} className={styles.sectionTitle}>
          {t("Ability")}
        </Text>
        <Text size="sm" c="gray.3" className={styles.abilityText}>
          {ability}
        </Text>
      </Box>
    </CardSection>
  );
}

function BorrowedAbilityList({
  heading,
  headingColor,
  items,
}: {
  heading: string;
  headingColor: string;
  items: { key: string; title: ReactNode; ability: string }[];
}) {
  if (items.length === 0) return null;
  return (
    <CardSection>
      <Box>
        <Text size="xs" fw={500} c={headingColor} mb={6}>
          {heading}
        </Text>
        <Stack gap={6}>
          {items.map((item) => (
            <Box key={item.key} p={8} className={styles.inheritedAbilityBox}>
              {item.title}
              <Text
                size="sm"
                c="gray.4"
                className={styles.inheritedAbilityText}
              >
                {item.ability}
              </Text>
            </Box>
          ))}
        </Stack>
      </Box>
    </CardSection>
  );
}

export function InheritedAbilityList({
  inherited,
}: {
  inherited: InheritedAbilities | null;
}) {
  return (
    <BorrowedAbilityList
      heading={t("Inherited Abilities")}
      headingColor="violet.4"
      items={(inherited?.abilities ?? []).map(
        ({ unitName, ability }, index) => ({
          key: String(index),
          ability,
          title: (
            <Text
              size="xs"
              c="violet.3"
              fw={600}
              mb={3}
              className={styles.inheritedAbilityTitle}
            >
              {unitName}
            </Text>
          ),
        }),
      )}
    />
  );
}

export function AssimilatedAbilityList({
  assimilated,
}: {
  assimilated: AssimilatedAbility[];
}) {
  return (
    <BorrowedAbilityList
      heading={t("Assimilated Flagship Abilities (Valefar Z)")}
      headingColor="teal.4"
      items={assimilated.map((entry, index) => ({
        key: String(index),
        ability: entry.ability,
        title: (
          <Group gap={6} mb={3}>
            <Image
              src={cdnImage(`/factions/${entry.faction.toLowerCase()}.png`)}
              alt={entry.faction}
              w={16}
              h={16}
            />
            <Text
              size="xs"
              c="teal.3"
              fw={600}
              className={styles.inheritedAbilityTitle}
            >
              {entry.flagshipName}
            </Text>
          </Group>
        ),
      }))}
    />
  );
}

export function UnitAbilitiesSection({
  unit,
  inherited,
}: {
  unit: Unit;
  inherited: InheritedAbilities | null;
}) {
  const dice = DICE_ABILITIES.filter(
    ({ hitsOn }) => unit[hitsOn] || inherited?.[hitsOn],
  );
  const sustainInherited = !!inherited?.sustainDamage && !unit.sustainDamage;
  const hasSustain = !!unit.sustainDamage || sustainInherited;
  const hasAny =
    dice.length > 0 ||
    !!unit.planetaryShield ||
    hasSustain ||
    !!unit.productionValue;
  if (!hasAny) return null;

  return (
    <CardSection>
      <Box>
        <Text mb={5} className={styles.sectionTitle}>
          {t("Unit Abilities")}
        </Text>
        <Stack gap={4}>
          {dice.map(({ label, hitsOn, dieCount }) => {
            const inheritedHitsOn = inherited?.[hitsOn];
            const count = inherited?.[dieCount] ?? unit[dieCount];
            return (
              <Group key={hitsOn} gap={6}>
                <Text size="sm" c="gray.4">
                  {t(label)}
                </Text>
                <Text size="sm" fw={600} c="white">
                  {inheritedHitsOn ?? unit[hitsOn]}
                  {(count ?? 0) > 1 && ` ×${count}`}
                </Text>
                {inheritedHitsOn && !unit[hitsOn] && <InheritedTag />}
              </Group>
            );
          })}
          {unit.planetaryShield && (
            <Text size="sm" c="gray.4">
              {t("Planetary Shield")}
            </Text>
          )}
          {hasSustain && (
            <Group gap={6}>
              <Text size="sm" c="gray.4">
                {t("Sustain Damage")}
              </Text>
              {sustainInherited && <InheritedTag />}
            </Group>
          )}
          {!!unit.productionValue && (
            <Group gap={6}>
              <Text size="sm" c="gray.4">
                {t("Production")}
              </Text>
              <Text size="sm" fw={600} c="white">
                {unit.productionValue}
              </Text>
            </Group>
          )}
        </Stack>
      </Box>
    </CardSection>
  );
}

function TechPrerequisites({ requirements }: { requirements?: string }) {
  if (!requirements) return null;
  return (
    <Group gap={2} ml="auto">
      {requirements.split("").map((char, i) => {
        const src = TECH_PREREQ_ICON[char];
        if (!src) return null;
        return (
          <Image
            key={`${char}-${i}`}
            src={src}
            alt={char}
            w={12}
            h={12}
            className={styles.techIcon}
          />
        );
      })}
    </Group>
  );
}

export function UpgradeSection({ upgrade }: { upgrade: UpgradeInfo | null }) {
  if (!upgrade) return null;
  const { upgradeUnit, upgradeTech } = upgrade;
  return (
    <CardSection>
      <Box p={8} className={styles.upgradeBox}>
        <Group gap={6} align="center" mb={upgradeUnit.ability ? 6 : 0}>
          <Text className={styles.sectionTitle}>
            {t("Upgrades to")}
          </Text>
          <IconArrowRight size={12} color="var(--ds-gray-6)" />
          <Text size="sm" fw={600} c="gray.4">
            {upgradeUnit.name}
          </Text>
          <TechPrerequisites requirements={upgradeTech.requirements} />
        </Group>
        {upgradeUnit.ability && (
          <Text size="sm" c="gray.6" className={styles.upgradeAbilityText}>
            {upgradeUnit.ability}
          </Text>
        )}
      </Box>
    </CardSection>
  );
}
