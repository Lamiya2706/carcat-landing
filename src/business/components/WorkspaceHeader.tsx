import { Avatar, Box, chakra, Flex, IconButton, Menu, Portal, Stack, Text } from "@chakra-ui/react";
import { businessPath } from "../paths";
import { clearSession } from "../session/session";
import { useT } from "../i18n/LocaleContext";
import type { Account } from "../session/accountService";
import { MenuIcon } from "./icons";
import { LanguageSwitch } from "./LanguageSwitch";

type Props = {
  /** Breadcrumb trail; the last entry is the current page. */
  trail: string[];
  account: Account | null;
  onOpenMenu: () => void;
  /** Wide screens: whether the sidebar is folded to icons (the button says what it will do). */
  sidebarCollapsed?: boolean;
};

const logOut = () => {
  clearSession();
  location.assign(businessPath("login"));
};

/** Top bar of the workspace: breadcrumb on the left, account on the right (Figma: Workspace header, 76px). */
export function WorkspaceHeader({ trail, account, onOpenMenu, sidebarCollapsed }: Props) {
  const t = useT();
  return (
    <Flex as="header" h="76px" px={{ base: "16px", md: "40px" }} bg="surface.primary" align="center" justify="space-between" gap="16px">
      <Flex align="center" gap="8px" minW={0}>
        <IconButton
          aria-label={sidebarCollapsed === undefined ? t("Open menu") : sidebarCollapsed ? t("Expand menu") : t("Collapse menu")}
          aria-expanded={sidebarCollapsed === undefined ? undefined : !sidebarCollapsed}
          variant="ghost"
          ml={{ base: 0, md: "-12px" }}
          onClick={onOpenMenu}
          color="fg.primary"
        >
          <MenuIcon size={22} />
        </IconButton>
        <Box as="nav" aria-label={t("Breadcrumb")} minW={0}>
          <Flex as="ol" listStyleType="none" m={0} p={0} gap="8px" textStyle="prS.regular" align="center">
            {trail.map((crumb, i) => {
              const last = i === trail.length - 1;
              return (
                <Flex as="li" key={crumb} gap="8px" align="center" minW={0} color={last ? "fg.primary" : "fg.secondary"} display={last ? "flex" : { base: "none", md: "flex" }}>
                  {i > 0 && (
                    <Box as="span" aria-hidden="true" display={{ base: "none", md: "inline" }}>
                      /
                    </Box>
                  )}
                  <Text as="span" fontWeight={last ? "500" : "400"} aria-current={last ? "page" : undefined} truncate>
                    {crumb}
                  </Text>
                </Flex>
              );
            })}
          </Flex>
        </Box>
      </Flex>
      <Flex align="center" gap="20px">
        <LanguageSwitch />
        {account && (
          <Menu.Root positioning={{ placement: "bottom-end", gutter: 8 }} onSelect={(e) => (e.value === "logout" ? logOut() : location.assign(businessPath("settings")))}>
            <Menu.Trigger asChild>
              <chakra.button type="button" display="flex" alignItems="center" gap="10px" textAlign="left" borderRadius="12px" cursor="pointer" _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "4px" }}>
                <Avatar.Root size="sm" w="36px" h="36px" bg="surface.secondary">
                  <Avatar.Fallback name={account.name} />
                  {account.avatarUrl && <Avatar.Image src={account.avatarUrl} alt="" />}
                </Avatar.Root>
                <Stack gap="0" display={{ base: "none", sm: "flex" }}>
                  <Text textStyle="prS.medium" fontWeight="600">
                    {account.name}
                  </Text>
                  <Text textStyle="caption.regular" color="fg.secondary">
                    {t("Account settings")}
                  </Text>
                </Stack>
              </chakra.button>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content minW="180px" p="8px" bg="surface.primary" borderRadius="16px" borderWidth="1px" borderColor="border.primary" boxShadow="0 16px 32px -12px rgba(18,18,18,.16)">
                  <Menu.Item value="settings" h="44px" px="12px" borderRadius="10px" textStyle="prM.regular" color="fg.primary" cursor="pointer" _highlighted={{ bg: "surface.secondary" }}>
                    {t("Settings")}
                  </Menu.Item>
                  <Menu.Item value="logout" h="44px" px="12px" borderRadius="10px" textStyle="prM.regular" color="fg.error" cursor="pointer" _highlighted={{ bg: "surface.secondary" }}>
                    {t("Log out")}
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        )}
      </Flex>
    </Flex>
  );
}
