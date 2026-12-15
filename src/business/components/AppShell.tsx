import { Box, Drawer, Flex, Portal } from "@chakra-ui/react";
import { useState, type ReactNode } from "react";
import { useAccount } from "../session/useAccount";
import { useProfilePhoto } from "../settings/queries";
import { useObjectUrl } from "../shared/useObjectUrl";
import type { BusinessView } from "../paths";
import { Sidebar } from "./Sidebar";
import { WorkspaceHeader } from "./WorkspaceHeader";

const SIDEBAR_WIDTH = "224px";

type Props = { current: BusinessView; trail: string[]; children: ReactNode };

/** Signed-in layout: sidebar (a drawer on small screens), workspace header and the page body. */
export function AppShell({ current, trail, children }: Props) {
  const account = useAccount();
  // the company's photo from the backend; without one the header shows initials
  const photoUrl = useObjectUrl(useProfilePhoto().data);
  const [menuOpen, setMenuOpen] = useState(false);
  const sidebar = <Sidebar current={current} unreadChats={account?.unreadChats} />;

  return (
    <Flex minH="100vh" bg="bg.page">
      <Box
        as="aside"
        w={SIDEBAR_WIDTH}
        flexShrink={0}
        display={{ base: "none", lg: "block" }}
        position="sticky"
        top={0}
        h="100vh"
      >
        {sidebar}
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
              {sidebar}
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
      <Flex direction="column" flex="1" minW={0}>
        <WorkspaceHeader trail={trail} account={account && { ...account, avatarUrl: photoUrl }} onOpenMenu={() => setMenuOpen(true)} />
        <Box as="main" flex="1" display="flex" flexDirection="column" px={{ base: "16px", md: "40px" }} pt="28px" pb="40px">
          {children}
        </Box>
      </Flex>
    </Flex>
  );
}
