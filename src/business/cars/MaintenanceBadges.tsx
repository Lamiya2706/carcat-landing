import { Box, Flex, Image } from "@chakra-ui/react";
import battery from "../../assets/business/part-battery.webp";
import brakePads from "../../assets/business/part-brake.webp";
import sparkPlugs from "../../assets/business/part-spark-plug.webp";
import { useT } from "../i18n/LocaleContext";
import type { MaintenancePart, MaintenanceStatus } from "./types";

const PARTS: Record<MaintenancePart, { label: string; image: string }> = {
  brakePads: { label: "Brake pads", image: brakePads },
  battery: { label: "Battery", image: battery },
  sparkPlugs: { label: "Spark plugs", image: sparkPlugs },
};

const SIZE = 36;
const STROKE = 1.5;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** One part in a 36px ring; the red arc grows clockwise from the top as the part wears out. */
function MaintenanceBadge({ part, wear }: MaintenanceStatus) {
  const t = useT();
  const { label, image } = PARTS[part];
  const worn = Math.min(1, Math.max(0, wear));
  const title = `${t(label)}: ${Math.round(worn * 100)}% ${t("worn")}`;
  return (
    <Box position="relative" w={`${SIZE}px`} h={`${SIZE}px`} flexShrink={0} title={title} role="img" aria-label={title}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="#FFFFFF" stroke="#E4E4E4" strokeWidth={STROKE} />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#F04438"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${worn * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </svg>
      <Image src={image} alt="" position="absolute" inset="6px" w="24px" h="24px" objectFit="contain" />
    </Box>
  );
}

/** The maintenance column: one badge per tracked part. */
export function MaintenanceBadges({ items }: { items: MaintenanceStatus[] }) {
  return (
    <Flex gap="2px">
      {items.map((item) => (
        <MaintenanceBadge key={item.part} {...item} />
      ))}
    </Flex>
  );
}
