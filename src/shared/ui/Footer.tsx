import { AppShell, Text } from "@/ds";
import { LanguageSelect } from "@/shared/ui/LanguageSelect";
import { VersionBadge } from "@/shared/ui/VersionBadge";
import { msg, t } from "@/i18n";
import classes from "./Footer.module.css";

const DISCLAIMER =
  msg("This website is an unofficial fan creation and is not affiliated with, sponsored by, or endorsed by Fantasy Flight Games or Asmodee North America. Twilight Imperium and all related trademarks and copyrights are the property of Fantasy Flight Games. This tool is for personal, non-commercial use only.");

export function Footer() {
  return (
    <AppShell.Footer className={classes.footer} p="xs">
      <div className={classes.row}>
        <VersionBadge />
        <LanguageSelect />
        <Text className={classes.text}>{t(DISCLAIMER)}</Text>
      </div>
    </AppShell.Footer>
  );
}
