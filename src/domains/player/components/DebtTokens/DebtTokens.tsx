import { Group, Text } from "@/ds";
import { SmallControlToken } from "@/shared/ui/ControlToken";
import { PlayerColorSwatch } from "@/shared/ui/PlayerColor/PlayerColor";
import { CircularFactionIcon } from "@/shared/ui/CircularFactionIcon";
import { getColorAlias } from "@/entities/lookup/colors";
import { useFactionColors } from "@/hooks/useFactionColors";
import { useGameData } from "@/state/useGameContext";
import { useDisclosure } from "@/hooks/useDisclosure";
import { DetailsCard } from "@/shared/ui/DetailsCard";
import { SmoothPopover } from "@/shared/ui/SmoothPopover";
import { Panel } from "@/shared/ui/primitives/Panel";
import { t, tn } from "@/i18n";
import { getFactionName } from "@/entities/lookup/factions";
import { getColorName } from "@/i18n/colorNames";
import classes from "./DebtTokens.module.css";

type Props = {
  debts: Record<string, number>;
  /**
   * Ledger form for the player band's salvage shelf, which has roughly 70px to
   * spare. The full form costs ~90px per creditor and with five of them it drove
   * the status compartment from its 148px base out to 444px, dragging the whole
   * band's geometry with it.
   */
  compact?: boolean;
};

export function DebtTokens({ debts, compact = false }: Props) {
  const factionColorMap = useFactionColors();
  const gameData = useGameData();
  const { opened, setOpened } = useDisclosure(false);

  const debtEntries = Object.entries(debts).filter(([, amount]) => amount > 0);
  if (debtEntries.length === 0) return null;

  /*
   * Direction matters and the field name does not carry it. A debt token IS the
   * debtor's own control token, handed over as an IOU — so the tokens in this
   * player's area belong to the players who owe THEM. Every entry here reads
   * "this colour owes me N", which is why the copy says "owed to you" and the
   * rows read "from".
   */
  const creditorName = (colorName: string) =>
    {
    const faction = factionColorMap?.[colorName]?.faction;
    return faction ? getFactionName(faction) : getColorName(colorName);
  };

  if (compact) {
    const total = debtEntries.reduce((sum, [, amount]) => sum + amount, 0);

    const ledger = (
      <div
        className={classes.ledger}
        role="group"
        tabIndex={0}
        aria-label={t("Debt owed to this player: {debts}", {
          debts: debtEntries
            .map(([color, count]) =>
              t("{count} from {creditor}", {
                count,
                creditor: creditorName(color),
              }),
            )
            .join(", "),
        })}
        onMouseEnter={() => setOpened(true)}
        onMouseLeave={() => setOpened(false)}
        onFocus={() => setOpened(true)}
        onBlur={() => setOpened(false)}
      >
        {/* The label is what makes a row of coloured pips read as debt rather
            than as some tally. It sits above the cells rather than beside them
            because vertical room is what this shelf has and width is what it
            does not. */}
        <span className={classes.ledgerLabel} aria-hidden="true">
          {t("Debt")}
        </span>
        <span className={classes.cells}>
          {debtEntries.map(([colorName, amount]) => (
            <span
              key={colorName}
              className={classes.cell}
              title={`${creditorName(colorName)}: ${amount}`}
            >
              <PlayerColorSwatch color={colorName} />
              <span className={classes.cellAmount} aria-hidden="true">
                {amount}
              </span>
            </span>
          ))}
        </span>
      </div>
    );

    /*
     * The shelf shows who and how much in ~70px, which is enough to scan but not
     * enough to name anyone. Hovering expands the same rows with the faction icon
     * and the player behind the colour — a ledger, aligned in three columns, so
     * the amounts stack in one scannable file rather than sitting inline.
     */
    return (
      <SmoothPopover opened={opened} onChange={setOpened} position="top">
        <SmoothPopover.Target>{ledger}</SmoothPopover.Target>
        <SmoothPopover.Dropdown p={0}>
          <DetailsCard width={252}>
            <DetailsCard.Title
              title={t("Owed to you")}
              subtitle={t("{tokens} from {players}", {
                tokens: tn(total, "{count} debt token", "{count} debt tokens"),
                players: tn(
                  debtEntries.length,
                  "{count} player||creditor",
                  "{count} players||creditor",
                ),
              })}
            />
            <div className={classes.sheet}>
              {debtEntries.map(([colorName, amount]) => {
                const faction = factionColorMap?.[colorName]?.faction;
                const player = gameData?.playerData?.find(
                  (candidate) => candidate.color === colorName,
                );
                return (
                  <div key={colorName} className={classes.sheetRow}>
                    <span className={classes.sheetIcon}>
                      {faction ? (
                        <CircularFactionIcon faction={faction} size={20} />
                      ) : (
                        <PlayerColorSwatch color={colorName} />
                      )}
                    </span>
                    <span className={classes.sheetWho}>
                      <span className={classes.sheetName}>
                        {player?.userName ?? creditorName(colorName)}
                      </span>
                      <span className={classes.sheetMeta}>
                        {faction ?? colorName}
                      </span>
                    </span>
                    <span className={classes.sheetAmount}>{amount}</span>
                  </div>
                );
              })}
            </div>
          </DetailsCard>
        </SmoothPopover.Dropdown>
      </SmoothPopover>
    );
  }

  return (
    <Panel className={classes.container}>
      <Group gap={8}>
        {debtEntries.map(([colorName, amount]) => (
          <Group key={colorName} gap={2} className={classes.row}>
            <SmallControlToken
              colorAlias={getColorAlias(colorName)}
              faction={factionColorMap?.[colorName]?.faction}
            />
            <Text className={classes.amount}>×{amount}</Text>
          </Group>
        ))}
      </Group>
    </Panel>
  );
}
