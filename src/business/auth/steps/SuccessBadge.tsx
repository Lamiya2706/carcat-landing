import { Box, Image } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import badge from "../../../assets/success-badge.webp";

const popIn = keyframes`
  0% { opacity: 0; transform: scale(.3) rotate(-25deg) }
  60% { opacity: 1; transform: scale(1.1) rotate(6deg) }
  100% { transform: scale(1) rotate(0) }
`;
const float = keyframes`
  0%, 100% { transform: translateY(0) rotate(0) }
  50% { transform: translateY(-5px) rotate(-3deg) }
`;
const burst = keyframes`
  0% { opacity: 0; transform: translate(-50%, -50%) scale(.4) }
  20% { opacity: 1 }
  100% { opacity: 0; transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) rotate(var(--r)) scale(1) }
`;

/** Confetti pieces: where each one flies to, its spin, and whether it is a grey dot instead of a lime strip. */
const CONFETTI = [
  { x: -78, y: -34, r: -140 },
  { x: 70, y: -44, r: 160, color: "#BDBDBD" },
  { x: 84, y: 12, r: 120 },
  { x: -86, y: 20, r: -90, dot: true },
  { x: -40, y: -62, r: 200 },
  { x: 34, y: 58, r: -160, color: "#BDBDBD" },
  { x: 52, y: -64, r: 90, dot: true },
  { x: -58, y: 52, r: 150 },
];

/** Animated tick badge on the "Account created!" / "Password updated!" step. */
export function SuccessBadge() {
  return (
    <Box position="relative" w="124px" h="100px" mx="auto" mb="22px" aria-hidden="true">
      <Image
        src={badge}
        alt=""
        position="relative"
        zIndex={1}
        w="124px"
        h="100px"
        animation={`${popIn} .7s cubic-bezier(.34,1.56,.64,1) both, ${float} 3.2s ease-in-out .8s infinite`}
        _motionReduce={{ animation: "none" }}
      />
      {CONFETTI.map(({ x, y, r, color, dot }, i) => (
        <Box
          key={i}
          position="absolute"
          left="50%"
          top="50%"
          w={dot ? "5px" : "7px"}
          h={dot ? "5px" : "10px"}
          borderRadius={dot ? "full" : "2px"}
          bg={dot ? "#E0E0E0" : (color ?? "brandLime")}
          opacity={0}
          style={{ "--x": `${x}px`, "--y": `${y}px`, "--r": `${r}deg` } as React.CSSProperties}
          animation={`${burst} 1s cubic-bezier(.2,.8,.2,1) .25s both`}
          _motionReduce={{ display: "none" }}
        />
      ))}
    </Box>
  );
}
