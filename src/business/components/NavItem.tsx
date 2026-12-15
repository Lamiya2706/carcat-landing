import { Box, chakra, Flex, Text } from "@chakra-ui/react";
import type { ComponentType } from "react";
import { useT } from "../i18n/LocaleContext";

export type NavItemProps = {
  label: string;
  icon: ComponentType<{ size?: number }>;
  href?: string;
  active?: boolean;
  badge?: number;
  /** Icon only (folded sidebar): the label shows as a tooltip and stays the accessible name. */
  collapsed?: boolean;
};

/** One row of the sidebar (Figma: Business / Sidebar item). Rows without href are not built yet: greyed out with a "Soon" pill. */
export function NavItem({ label, icon: Icon, href, active, badge, collapsed = false }: NavItemProps) {
  const t = useT();
  const available = Boolean(href);
  return (
    <chakra.a
      href={href}
      aria-current={active ? "page" : undefined}
      aria-disabled={available ? undefined : true}
      title={collapsed ? (available ? label : `${label} · ${t("Coming soon")}`) : available ? undefined : t("Coming soon")}
      aria-label={collapsed ? label : undefined}
      display="flex"
      alignItems="center"
      gap="12px"
      h="44px"
      px="12px"
      borderRadius="12px"
      textStyle="prS.medium"
      color={available ? "fg.primary" : "fg.placeholder"}
      textDecoration="none"
      bg={active ? "action.secondaryActive" : "transparent"}
      cursor={available ? "pointer" : "default"}
      transition="background-color .2s"
      _hover={available && !active ? { bg: "surface.field" } : undefined}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
    >
      <Box as="span" display="flex" flexShrink={0}>
        <Icon size={20} />
      </Box>
      <Flex flex="1" minW={0} align="center" gap="12px" opacity={collapsed ? 0 : 1} transition="opacity 200ms" aria-hidden={collapsed || undefined}>
        {/* a "Soon" pill leaves less room: those labels may take two lines instead of being cut */}
        <Text as="span" flex="1" minW={0} {...(available ? { truncate: true } : { lineClamp: 2, lineHeight: "16px" })}>
          {label}
        </Text>
        {!available ? (
          <Box as="span" flexShrink={0} px="6px" py="1px" borderRadius="full" bg="surface.field" color="fg.secondary" fontSize="10px" lineHeight="14px" fontWeight="600">
            {t("Soon")}
          </Box>
        ) : badge ? (
          <Flex
            as="span"
            minW="16px"
            h="16px"
            px="4px"
            borderRadius="full"
            bg="dangerBadge"
            color="fg.inverse"
            textStyle="caption.badge"
            align="center"
            justify="center"
            aria-label={`${badge} unread`}
          >
            {badge}
          </Flex>
        ) : (
          <Box as="span" w="16px" />
        )}
      </Flex>
    </chakra.a>
  );
}
