import { Box, chakra, Flex } from "@chakra-ui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { glideTo, restingLeft } from "./scrollTrack";
import { ChevronLeftIcon, ChevronRightIcon } from "../../components/icons";
import { useT } from "../../i18n/LocaleContext";
import type { Vehicle } from "../types";
import { VehicleCard } from "./VehicleCard";

type Props = { cars: Vehicle[]; selectedId: string | null; onSelect: (id: string) => void };

/** Width of the fade at an edge with more cars; narrow on phones, where one card fills the row. */
const fadeFor = (trackWidth: number) => (trackWidth < 500 ? 16 : 72);

function Arrow({ direction, disabled, onClick }: { direction: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  const t = useT();
  const Icon = direction === "prev" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <chakra.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? t("Previous car") : t("Next car")}
      w="40px"
      h="40px"
      flexShrink={0}
      display="flex"
      alignItems="center"
      justifyContent="center"
      borderRadius="full"
      bg="surface.primary"
      color="fg.primary"
      cursor="pointer"
      transition="opacity .2s"
      _hover={{ bg: "surface.fieldHover" }}
      _disabled={{ opacity: 0.4, cursor: "default", _hover: { bg: "surface.primary" } }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
    >
      <Icon size={20} />
    </chakra.button>
  );
}

/**
 * Horizontal row of car cards with ‹ › arrows (Figma: Vehicles · horizontal carousel).
 * ‹ › choose the previous / next car, and the row glides so the chosen car leads with the one before it peeking in.
 * It also scrolls by touch or trackpad; the edge that has more cars fades out.
 */
export function VehicleCarousel({ cars, selectedId, onSelect }: Props) {
  const t = useT();
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLButtonElement>());
  const [edges, setEdges] = useState({ start: true, end: true, fade: 72 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1, fade: fadeFor(el.clientWidth) });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, cars.length]);

  // glide to the chosen car, whether it came from the arrows, a click or the car menu
  useEffect(() => {
    const el = track.current;
    const card = selectedId ? cards.current.get(selectedId) : undefined;
    if (!el || !card) return;
    const padding = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    return glideTo(el, restingLeft(card.offsetLeft, padding, fadeFor(el.clientWidth)));
  }, [selectedId, cars.length]);

  const index = cars.findIndex((c) => c.id === selectedId);
  const step = (direction: 1 | -1) => {
    const next = cars[index + direction];
    if (next) onSelect(next.id);
  };

  const fade = `${edges.fade}px`;
  const mask = [edges.start ? "black" : `transparent, black ${fade}`, edges.end ? "black" : `black calc(100% - ${fade}), transparent`].join(", ");

  return (
    <Flex align="center" gap="12px" role="group" aria-label={t("Your cars")}>
      <Arrow direction="prev" disabled={index <= 0} onClick={() => step(-1)} />
      <Box
        ref={track}
        onScroll={measure}
        flex="1"
        minW={0}
        position="relative"
        display="flex"
        gap="16px"
        overflowX="auto"
        scrollSnapType="x mandatory"
        scrollPaddingInlineStart={`${edges.fade + 2}px`}
        p="2px"
        css={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" }, maskImage: `linear-gradient(to right, ${mask})` }}
      >
        {cars.map((car) => (
          <VehicleCard
            key={car.id}
            ref={(el) => {
              if (el) cards.current.set(car.id, el);
              else cards.current.delete(car.id);
            }}
            vehicle={car}
            selected={car.id === selectedId}
            onSelect={() => onSelect(car.id)}
          />
        ))}
      </Box>
      <Arrow direction="next" disabled={index < 0 || index >= cars.length - 1} onClick={() => step(1)} />
    </Flex>
  );
}
