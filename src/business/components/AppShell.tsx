import { Box, Drawer, Flex, Portal, useBreakpointValue } from "@chakra-ui/react";
import { useState, type ReactNode } from "react";
import { useAccount } from "../session/useAccount";
import { useProfilePhoto } from "../settings/queries";
import { useObjectUrl } from "../shared/useObjectUrl";
import type { BusinessView } from "../paths";
import { Sidebar } from "./Sidebar";
import { WorkspaceHeader } from "./WorkspaceHeader";

const SIDEBAR_WIDTH = "224px";
const RAIL_WIDTH = "80px";
const COLLAPSED_KEY = "ccb-sidebar-collapsed";

const readCollapsed = () => {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
};

type Props = { current: BusinessView; trail: string[]; children: ReactNode };

/** Signed-in layout: sidebar (folds to icons on wide screens, a drawer on small ones), workspace header and the page body. */
export function AppShell({ current, trail, children }: Props) {
  const account = useAccount();
  // the company's photo from the backend; without one the header shows initials
  const photoUrl = useObjectUrl(useProfilePhoto().data);
  const [menuOpen, setMenuOpen] = useState(false);
  // wide screens: the sidebar folds to an icon rail and back (remembered in this browser); narrow ones use a drawer
  const wide = useBreakpointValue({ base: false, lg: true }) ?? false;
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const toggleMenu = () => {
    if (!wide) return setMenuOpen(true);
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
    } catch {
      /* not remembered */
    }
  };
  const sidebar = (folded: boolean) => <Sidebar current={current} unreadChats={account?.unreadChats} collapsed={folded} />;

  return (
    <Flex minH="100vh" bg="bg.page">
      <Box
        as="aside"
        w={collapsed ? RAIL_WIDTH : SIDEBAR_WIDTH}
        flexShrink={0}
        display={{ base: "none", lg: "block" }}
        position="sticky"
        top={0}
        h="100vh"
        overflow="hidden"
        transition="width 300ms cubic-bezier(.22,.9,.24,1)"
      >
        {sidebar(collapsed)}
      </Box>
      <Drawer.Root open={menuOpen} onOpenChange={(e) => setMenuOpen(e.open)} placement="start">
        <Portal>
          <Drawer.Backdrop bg="blackAlpha.400" _open={{ animation: "fade-in 280ms ease-out" }} _closed={{ animation: "fade-out 220ms ease-in" }} />
          <Drawer.Positioner>
            <Drawer.Content
              w={SIDEBAR_WIDTH}
              maxW={SIDEBAR_WIDTH}
              boxShadow="0 0 40px rgba(18,18,18,.18)"
              // a glide in and out rather than Chakra's default
              _open={{ animation: "slide-from-left-full 320ms cubic-bezier(.22,.9,.24,1)" }}
              _closed={{ animation: "slide-to-left-full 240ms cubic-bezier(.4,0,1,1)" }}
            >
              {sidebar(false)}
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
      <Flex direction="column" flex="1" minW={0}>
        <WorkspaceHeader trail={trail} account={account && { ...account, avatarUrl: photoUrl }} onOpenMenu={toggleMenu} sidebarCollapsed={wide ? collapsed : undefined} />
        <Box as="main" flex="1" display="flex" flexDirection="column" px={{ base: "16px", md: "40px" }} pt="28px" pb="40px">
          {children}
        </Box>
      </Flex>
    </Flex>
  );
}
