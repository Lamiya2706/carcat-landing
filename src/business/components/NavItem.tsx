import { Box, chakra, Flex, Text } from "@chakra-ui/react";
import type { ComponentType } from "react";

export type NavItemProps = {
  label: string;
  icon: ComponentType<{ size?: number }>;
  href?: string;
  active?: boolean;
  badge?: number;
};

/** One row of the sidebar (Figma: Business / Sidebar item). Rows without href are not built yet. */
export function NavItem({ label, icon: Icon, href, active, badge }: NavItemProps) {
  const available = Boolean(href);
  return (
    <chakra.a
      href={href}
      aria-current={active ? "page" : undefined}
      aria-disabled={available ? undefined : true}
      title={available ? undefined : "Coming soon"}
      display="flex"
      alignItems="center"
      gap="12px"
      h="44px"
      px="12px"
      borderRadius="12px"
      textStyle="prS.medium"
      color="fg.primary"
      textDecoration="none"
      bg={active ? "action.secondaryActive" : "transparent"}
      cursor={available ? "pointer" : "default"}
      transition="background-color .2s"
      _hover={available && !active ? { bg: "surface.field" } : undefined}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
    >
      <Icon size={20} />
      <Text as="span" flex="1" truncate>
        {label}
      </Text>
      {badge ? (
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
    </chakra.a>
  );
}
