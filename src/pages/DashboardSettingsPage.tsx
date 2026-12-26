import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { PageShell } from "@/layout/PageShell";
import { DashboardSettingsPanel } from "@/domains/dashboard/DashboardSettingsPanel";
import classes from "@/domains/dashboard/DashboardPage.module.css";
import { t } from "@/i18n";

export default function DashboardSettingsPage() {
  useDocumentTitle(t("Dashboard Settings"));

  return (
    <PageShell footer mainClassName={classes.main}>
      <div className={classes.wrap}>
        <DashboardSettingsPanel />
      </div>
    </PageShell>
  );
}
