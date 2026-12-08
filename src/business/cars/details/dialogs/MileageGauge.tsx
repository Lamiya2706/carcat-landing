import { Box } from "@chakra-ui/react";

/** Speedometer of "Edit mileage". The dial reads thousands of km, so the needle shows the mileage typed. */
type Props = { km: number; label: string; unitLabel: string };

const CX = 150;
const CY = 160;
const R = 140;
const START = 200; // degrees, 0 on the dial
const SWEEP = 220; // to -20 degrees, 200 on the dial
const MAX = 200;

const angleFor = (v: number) => START - (SWEEP * Math.min(MAX, Math.max(0, v))) / MAX;
const at = (deg: number, r: number) => {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY - r * Math.sin(rad) };
};

const TICKS = Array.from({ length: MAX / 2 + 1 }, (_, i) => i * 2);

export function MileageGauge({ km, label, unitLabel }: Props) {
  const needle = angleFor(km / 1000);
  return (
    <Box as="figure" m={0} w="full" mx="auto">
      <svg viewBox="0 0 300 212" width="100%" role="img" aria-label={label}>
        <defs>
          <linearGradient id="needle-fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#2563EB" />
            <stop offset="1" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        {TICKS.map((v) => {
          const major = v % 20 === 0;
          const mid = v % 10 === 0;
          const a = angleFor(v);
          const outer = at(a, R);
          const inner = at(a, R - (major ? 16 : mid ? 11 : 7));
          return (
            <line
              key={v}
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              stroke={major ? "#8A8A8A" : "#B0B0B0"}
              strokeWidth={major ? 3 : mid ? 1.6 : 1}
              strokeLinecap="round"
            />
          );
        })}
        {TICKS.filter((v) => v % 20 === 0).map((v) => {
          const p = at(angleFor(v), R - 34);
          return (
            <text key={v} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="700" fill="#B0B0B0">
              {v}
            </text>
          );
        })}
        <text x={CX} y={92} textAnchor="middle" fontSize="12" fontWeight="700" fill="#B0B0B0">
          {unitLabel}
        </text>

        <g style={{ transform: `rotate(${-needle}deg)`, transformOrigin: `${CX}px ${CY}px`, transformBox: "view-box", transition: "transform .6s cubic-bezier(.2,.8,.2,1)" }}>
          <polygon points={`${CX},${CY - 5} ${CX + R - 18},${CY - 1.2} ${CX + R - 18},${CY + 1.2} ${CX},${CY + 5}`} fill="url(#needle-fill)" />
        </g>
        <circle cx={CX} cy={CY} r={15} fill="#fff" stroke="#2F6FDE" strokeWidth={4} />
        <circle cx={CX} cy={CY} r={6} fill="none" stroke="#2F6FDE" strokeWidth={3} />
      </svg>
    </Box>
  );
}
