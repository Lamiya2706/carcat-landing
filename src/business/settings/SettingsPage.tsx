import { Flex, Heading, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { AppShell } from "../components/AppShell";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { LogoutIcon } from "../components/icons";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { businessPath } from "../paths";
import { clearSession } from "../session/session";
import { FeedbackPanel } from "./FeedbackPanel";
import { LanguagePanel } from "./LanguagePanel";
import { PRIVACY_POLICY, TERMS } from "./policies";
import { PolicyPanel } from "./PolicyPanel";
import { ProfilePanel } from "./ProfilePanel";
import { useProfile } from "./queries";
import { SettingsNav } from "./SettingsNav";
import { SupportPanel } from "./SupportPanel";
import { rememberTabInLocation, tabFromLocation, type SettingsTab } from "./tabs";
import { VerifyBanner } from "./VerifyBanner";

const signOut = () => {
  clearSession();
  location.assign(businessPath("login"));
};

/** /business/settings/: Verify banner, the Settings menu and the chosen section (Figma: Settings). */
export function SettingsPage() {
  const t = useT();
  const [tab, setTab] = useState<SettingsTab>(tabFromLocation);
  const [confirmLogOut, setConfirmLogOut] = useState(false);
  const profile = useProfile();

  useEffect(() => {
    document.title = `${t("Settings")} — CarCat Business`;
  }, [t]);

  const select = (next: SettingsTab) => {
    setTab(next);
    rememberTabInLocation(next);
  };

  return (
    <AppShell current="settings" trail={[t("Workspace"), t("Settings")]}>
      <Stack gap="24px">
        <Heading as="h1" textStyle="h2" color="fg.primary">
          {t("Settings")}
        </Heading>
        {profile.data && !profile.data.verified && (
          <VerifyBanner onVerify={() => toaster.create({ title: t("Verify your identity"), description: t("This screen is coming next."), type: "info" })} />
        )}
        <Flex gap="24px" align={{ base: "stretch", lg: "flex-start" }} direction={{ base: "column", lg: "row" }}>
          <SettingsNav current={tab} onSelect={select} onLogOut={() => setConfirmLogOut(true)} />
          {tab === "profile" && <ProfilePanel onDeleted={signOut} />}
          {tab === "language" && <LanguagePanel />}
          {tab === "feedback" && <FeedbackPanel />}
          {tab === "support" && <SupportPanel />}
          {tab === "privacy" && <PolicyPanel policy={PRIVACY_POLICY} onDone={() => select("profile")} />}
          {tab === "terms" && <PolicyPanel policy={TERMS} onDone={() => select("profile")} />}
        </Flex>
      </Stack>
      <ConfirmDialog
        open={confirmLogOut}
        icon={<LogoutIcon size={24} />}
        title={t("Log out")}
        description={t("Are you sure you want to sign out of your account?")}
        secondary={{ label: t("Cancel"), onClick: () => setConfirmLogOut(false) }}
        primary={{ label: t("Log out"), onClick: signOut }}
        onDismiss={() => setConfirmLogOut(false)}
      />
    </AppShell>
  );
}
