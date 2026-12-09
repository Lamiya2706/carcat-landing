import { Box, chakra, Stack } from "@chakra-ui/react";
import type { ComponentType } from "react";
import { FeedbackIcon, GlobeIcon, LogoutIcon, ProfileCircleIcon, ShieldCheckIcon, SupportQuestionIcon, TermsIcon } from "../components/icons";
import { useT } from "../i18n/LocaleContext";
import type { SettingsTab } from "./tabs";

const ITEMS: { tab: SettingsTab; label: string; icon: ComponentType<{ size?: number }> }[] = [
  { tab: "profile", label: "Profile", icon: ProfileCircleIcon },
  { tab: "language", label: "Language", icon: GlobeIcon },
  { tab: "feedback", label: "App feedback", icon: FeedbackIcon },
  { tab: "support", label: "Support", icon: SupportQuestionIcon },
  { tab: "privacy", label: "Privacy policy", icon: ShieldCheckIcon },
  { tab: "terms", label: "Terms and conditions", icon: TermsIcon },
];

function Item({ label, icon: Icon, active, onClick }: { label: string; icon: ComponentType<{ size?: number }>; active?: boolean; onClick: () => void }) {
  return (
    <chakra.button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      display="flex"
      alignItems="center"
      gap="12px"
      w="full"
      h="44px"
      px="12px"
      borderRadius="12px"
      textStyle="prS.medium"
      color="fg.primary"
      textAlign="start"
      cursor="pointer"
      bg={active ? "action.secondaryActive" : "transparent"}
      _hover={{ bg: active ? "action.secondaryActive" : "surface.secondary" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "-2px" }}
    >
      <Icon size={20} />
      {label}
    </chakra.button>
  );
}

/** The Settings menu (Figma: Settings navigation, 248px card). */
export function SettingsNav({ current, onSelect, onLogOut }: { current: SettingsTab; onSelect: (tab: SettingsTab) => void; onLogOut: () => void }) {
  const t = useT();
  return (
    <Box as="nav" aria-label={t("Settings")} w={{ base: "full", lg: "248px" }} flexShrink={0} bg="surface.primary" borderRadius="20px" p="16px">
      <Stack gap="4px">
        {ITEMS.map((item) => (
          <Item key={item.tab} label={t(item.label)} icon={item.icon} active={current === item.tab} onClick={() => onSelect(item.tab)} />
        ))}
        <Box h="1px" bg="border.primary" opacity={0.6} my="8px" />
        <Item label={t("Log out")} icon={LogoutIcon} onClick={onLogOut} />
      </Stack>
    </Box>
  );
}
