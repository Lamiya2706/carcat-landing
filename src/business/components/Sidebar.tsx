import { Flex, Stack } from "@chakra-ui/react";
import { useT } from "../i18n/LocaleContext";
import { businessPath, type BusinessView } from "../paths";
import { BusinessLogo } from "./BusinessLogo";
import {
  BellIcon,
  CalendarIcon,
  CarIcon,
  ChatIcon,
  HistoryIcon,
  ServicesIcon,
  SettingsIcon,
  SupportIcon,
  WrenchIcon,
} from "./icons";
import { NavItem, type NavItemProps } from "./NavItem";

type Props = { current: BusinessView; unreadChats?: number; /** Icons only (the folded rail). */ collapsed?: boolean };

/** Left navigation of the business workspace (Figma: Business / Sidebar, 224px wide). */
export function Sidebar({ current, unreadChats = 0, collapsed = false }: Props) {
  const t = useT();
  const items: (NavItemProps & { key: string })[] = [
    { key: "cars", label: t("My Cars"), icon: CarIcon, href: businessPath("cars"), active: current === "cars" },
    { key: "maintenance", label: t("Maintenance"), icon: WrenchIcon, href: businessPath("maintenance"), active: current === "maintenance" },
    { key: "services", label: t("Services"), icon: ServicesIcon },
    { key: "bookings", label: t("My bookings"), icon: CalendarIcon },
    { key: "history", label: t("Digital History"), icon: HistoryIcon, href: businessPath("history"), active: current === "history" },
    { key: "chat", label: t("Chat"), icon: ChatIcon, badge: unreadChats },
    { key: "notifications", label: t("Notifications"), icon: BellIcon },
    { key: "settings", label: t("Settings"), icon: SettingsIcon, href: businessPath("settings"), active: current === "settings" },
  ];
  return (
    <Flex direction="column" justify="space-between" h="full" bg="surface.primary" pt="40px" px="16px" pb="24px">
      <Stack gap="40px">
        <BusinessLogo markOnly={collapsed} />
        <nav aria-label={t("Main navigation")}>
          <Stack gap="12px">
            {items.map(({ key, ...item }) => (
              <NavItem key={key} {...item} collapsed={collapsed} />
            ))}
          </Stack>
        </nav>
      </Stack>
      <NavItem label={t("Help & support")} icon={SupportIcon} collapsed={collapsed} />
    </Flex>
  );
}
