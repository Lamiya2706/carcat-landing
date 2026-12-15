import { Box, chakra } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";

/**
 * "Your photo is being prepared" (Figma: Test, 7482:35904): a round field of grey dots that ripples out
 * from the centre, over and over. Each dot grows and fades in, then out, a little after the ones nearer the centre.
 */
const ripple = keyframes`
  0%, 100% { transform: scale(.35); opacity: .15; }
  35% { transform: scale(1); opacity: .9; }
  70% { transform: scale(.35); opacity: .15; }
`;

const GRID = 7;
const CENTRE = (GRID - 1) / 2;
const DOTS = Array.from({ length: GRID * GRID }, (_, i) => {
  const x = (i % GRID) - CENTRE;
  const y = Math.floor(i / GRID) - CENTRE;
  return { x, y, d: Math.hypot(x, y) };
}).filter((dot) => dot.d <= CENTRE + 0.2);

type Props = { size?: number; label: string };

export function PhotoLoader({ size = 56, label }: Props) {
  const step = size / GRID;
  return (
    <Box role="status" aria-label={label} position="relative" w={`${size}px`} h={`${size}px`} color="fg.secondary">
      {DOTS.map(({ x, y, d }) => (
        <chakra.span
          key={`${x},${y}`}
          position="absolute"
          left={`${(x + CENTRE) * step + step * 0.2}px`}
          top={`${(y + CENTRE) * step + step * 0.2}px`}
          w={`${step * 0.6}px`}
          h={`${step * 0.6}px`}
          borderRadius="full"
          bg="currentColor"
          // bigger dots near the centre, as in the design
          css={{
            animation: `${ripple} 1.6s ease-in-out infinite`,
            animationDelay: `${d * 0.14}s`,
            "@media (prefers-reduced-motion: reduce)": { animation: "none", opacity: 0.5 },
          }}
          style={{ scale: String(1 - d / (CENTRE * 2.4)) }}
        />
      ))}
    </Box>
  );
}
