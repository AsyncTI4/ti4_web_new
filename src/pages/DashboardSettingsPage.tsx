import { useLoaderData } from "react-router-dom";
import type { SettingsDraft } from "@/domains/dashboard/settingsDraft";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { PageShell } from "@/layout/PageShell";
import { DashboardSettingsPanel } from "@/domains/dashboard/DashboardSettingsPanel";
import classes from "@/domains/dashboard/DashboardPage.module.css";
import { t } from "@/i18n";

export { createSettingsDraft } from "@/domains/dashboard/settingsDraft";

export default function DashboardSettingsPage() {
  const draft = useLoaderData() as SettingsDraft;
  useDocumentTitle(t("Dashboard Settings"));

  return (
    <PageShell footer mainClassName={classes.main}>
      <div className={classes.wrap}>
        <DashboardSettingsPanel draftStore={draft} />
      </div>
    </PageShell>
  );
}
