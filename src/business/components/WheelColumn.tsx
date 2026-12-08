import { Box, chakra } from "@chakra-ui/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type WheelOption = { value: number; label: string };

type Props = { label: string; options: WheelOption[]; value: number; onChange: (value: number) => void };

const ITEM_H = 44;
const VISIBLE = 7;
const SETTLE_MS = 120;

const prefersReducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One scrolling column of the date wheel (Figma: Select date). The centred row is the value; rows shrink
 * and fade with distance. Scroll, click a row, or use ↑ ↓ PageUp PageDown Home End when focused.
 */
export function WheelColumn({ label, options, value, onChange }: Props) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>();
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const [pos, setPos] = useState(index);

  // bring the value to the centre when it changes from outside the scroll (keys, clicks, first open)
  const mounted = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const top = index * ITEM_H;
    if (Math.abs(el.scrollTop - top) < 1) return;
    el.scrollTo({ top, behavior: mounted.current && !prefersReducedMotion() ? "smooth" : "auto" });
    if (!mounted.current) setPos(index);
    mounted.current = true;
  }, [index]);

  useEffect(() => () => clearTimeout(settle.current), []);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    setPos(el.scrollTop / ITEM_H);
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const i = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM_H)));
      if (options[i] && options[i].value !== value) onChange(options[i].value);
    }, SETTLE_MS);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5, Home: -options.length, End: options.length };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const i = Math.min(options.length - 1, Math.max(0, index + moves[e.key]));
    onChange(options[i].value);
  };

  return (
    <Box position="relative" flex="1" minW={0}>
      <chakra.div
        ref={ref}
        role="listbox"
        aria-label={label}
        aria-activedescendant={`${id}-${index}`}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        h={`${ITEM_H * VISIBLE}px`}
        overflowY="auto"
        py={`${ITEM_H * Math.floor(VISIBLE / 2)}px`}
        scrollSnapType="y mandatory"
        borderRadius="16px"
        outline="none"
        _focusVisible={{ boxShadow: "inset 0 0 0 2px {colors.fg.primary}" }}
        css={{
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
          maskImage: "linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent)",
        }}
      >
        {options.map((o, i) => {
          const d = Math.abs(i - pos);
          const centred = i === index;
          return (
            <chakra.div
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={centred}
              onClick={() => onChange(o.value)}
              h={`${ITEM_H}px`}
              display="flex"
              alignItems="center"
              justifyContent="center"
              scrollSnapAlign="center"
              cursor="pointer"
              whiteSpace="nowrap"
              fontSize={`${Math.max(18, 32 - d * 4)}px`}
              fontWeight={d < 0.5 ? 500 : 400}
              color={d < 0.5 ? "fg.primary" : "fg.placeholder"}
              opacity={Math.max(0.25, 1 - d * 0.2)}
              userSelect="none"
            >
              {o.label}
            </chakra.div>
          );
        })}
      </chakra.div>
    </Box>
  );
}
