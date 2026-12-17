import { Box, chakra, Drawer, Flex, Portal } from "@chakra-ui/react";
import { useT } from "../i18n/LocaleContext";
import { ArrowLeftLinearIcon } from "./icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAccount } from "../session/useAccount";
import { useProfilePhoto } from "../settings/queries";
import { useObjectUrl } from "../shared/useObjectUrl";
import type { BusinessView } from "../paths";
import { Sidebar } from "./Sidebar";
import { WorkspaceHeader } from "./WorkspaceHeader";

const SIDEBAR_WIDTH = "224px";
const RAIL_WIDTH = "80px";
const COLLAPSED_KEY = "ccb-sidebar-collapsed";
const GLIDE = "300ms cubic-bezier(.22,.9,.24,1)";

/** Round « / » on the sidebar's right edge, level with the logo (Lamiya's reference, icon from the Figma set). */
function RailToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const t = useT();
  const label = collapsed ? t("Expand menu") : t("Collapse menu");
  return (
    <chakra.button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      aria-expanded={!collapsed}
      position="absolute"
      top="44px"
      right="-14px"
      w="28px"
      h="28px"
      display="flex"
      alignItems="center"
      justifyContent="center"
      borderRadius="full"
      bg="surface.primary"
      borderWidth="1px"
      borderColor="border.secondary"
      boxShadow="0 2px 8px rgba(18,18,18,.08)"
      color="fg.secondary"
      cursor="pointer"
      transition="color .2s, background-color .2s"
      _hover={{ color: "fg.primary", bg: "surface.secondary" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
    >
      <Box as="span" display="flex" transition={`transform ${GLIDE}`} transform={collapsed ? "rotate(180deg)" : undefined}>
        <ArrowLeftLinearIcon size={14} />
      </Box>
    </chakra.button>
  );
}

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
  // wide screens: the round « button on the sidebar's edge folds it to an icon rail and back (remembered in
  // this browser); narrow screens open it as a drawer from the header's menu button
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const toggleRail = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
    } catch {
      /* not remembered */
    }
  };
  // a folded rail opens over the page while the pointer (or keyboard focus) is on it, and folds again on leave
  const [peek, setPeek] = useState(false);
  const peekTimer = useRef<number | undefined>(undefined);
  const peekSoon = (on: boolean) => {
    window.clearTimeout(peekTimer.current);
    // a short wait before opening, so passing over the rail on the way to the page doesn't flash it open
    peekTimer.current = window.setTimeout(() => setPeek(on), on ? 120 : 80);
  };
  useEffect(() => () => window.clearTimeout(peekTimer.current), []);
  const open = !collapsed || peek;
  const sidebar = (folded: boolean) => <Sidebar current={current} unreadChats={account?.unreadChats} collapsed={folded} />;

  return (
    <Flex minH="100vh" bg="bg.page">
      {/* the space the sidebar takes in the layout: the rail's width while folded, even while it peeks open */}
      <Box flexShrink={0} display={{ base: "none", lg: "block" }} position="sticky" top={0} h="100vh" zIndex={3} w={collapsed ? RAIL_WIDTH : SIDEBAR_WIDTH} transition={`width ${GLIDE}`}>
        <Box
          position="absolute"
          top={0}
          left={0}
          h="full"
          w={open ? SIDEBAR_WIDTH : RAIL_WIDTH}
          transition={`width ${GLIDE}, box-shadow ${GLIDE}`}
          boxShadow={collapsed && peek ? "8px 0 32px rgba(18,18,18,.12)" : "none"}
          onMouseEnter={() => collapsed && peekSoon(true)}
          onMouseLeave={() => peekSoon(false)}
          onFocus={() => collapsed && setPeek(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setPeek(false)}
        >
          <Box as="aside" w="full" h="full" overflow="hidden">
            {sidebar(!open)}
          </Box>
          {/* while peeking, the button pins the sidebar open */}
          <RailToggle
            collapsed={collapsed}
            onToggle={() => {
              toggleRail();
              setPeek(false);
            }}
          />
        </Box>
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
        <WorkspaceHeader trail={trail} account={account && { ...account, avatarUrl: photoUrl }} onOpenMenu={() => setMenuOpen(true)} />
        <Box as="main" flex="1" display="flex" flexDirection="column" px={{ base: "16px", md: "40px" }} pt="28px" pb="40px">
          {children}
        </Box>
      </Flex>
    </Flex>
  );
}
