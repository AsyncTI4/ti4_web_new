import { englishText, msg, t } from "@/i18n";

const CHORUS = [
  msg("Ping ping, where'd my opponent go?"),
  msg("Bot keeps callin', but they never show"),
  msg("I'm waitin' here for you, I saved you a place"),
  msg("It's your turn, it's your turn, come move into my space"),
];

/** The sung lines, in the order of `LINES`. */
const LYRICS = [
  msg("Destroyer on the board, been sittin' here all week"),
  msg("My opponent's AFK, baby, they won't even speak"),
  msg("Cruiser in the next hex, lookin' so fine"),
  msg("If they'd just activate you, girl, you'd be mine"),
  ...CHORUS,
  msg("Carrier's got fighters, they're all fallin' asleep"),
  msg("Dreadnought's gettin' dusty, it's been three days deep"),
  msg("War Sun's in the corner, been there since round one"),
  msg('Somebody hit "end turn" so the dancin\' can come'),
  msg("Fleet's on the map, just waitin' for a sign"),
  msg('Six players clickin\' "No Sabo," but one is takin\' time'),
  msg("Bot pinged at midnight, bot pinged again at four"),
  msg('Still waitin\' on your "whens" and "afters," baby, what\'s this for?'),
  ...CHORUS,
  msg("Cruiser... baby..."),
  msg("One day they'll move you..."),
  msg("It's still their turn"),
];

/** A sung line in the viewer's language, or null when that is the English. */
export function translatedLyric(index: number): string | null {
  const translated = t(LYRICS[index]);
  return translated === englishText(LYRICS[index]) ? null : translated;
}
