import { Box, Flex, Image, Skeleton, Text } from "@chakra-ui/react";
import { CheckIcon, WrenchIcon } from "../components/icons";
import { useLocaleContext } from "../i18n/LocaleContext";
import { useSchedule } from "./queries";
import { servicePicture } from "./schedule/catalog";
import { serviceProgress, type ProgressTone } from "./schedule/progress";
import { itemName, type ScheduleItem } from "./schedule/types";
import type { Vehicle } from "./types";

const SIZE = 36;
const STROKE = 1.5;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** At most this many rings; the rest is a "+N". */
const MAX_SHOWN = 3;
const RING: Record<Exclude<ProgressTone, "success">, string> = { warning: "#F79009", error: "#F04438" };

type Due = { item: ScheduleItem; used: number; tone: Exclude<ProgressTone, "success"> };

/** Services that need attention soon (orange) or now (red), most worn first. */
export function dueServices(items: ScheduleItem[], mileageKm: number): Due[] {
  return items
    .filter((item) => !item.hidden && item.next)
    .map((item) => ({ item, ...serviceProgress(item, mileageKm) }))
    .filter((p): p is typeof p & { tone: Due["tone"] } => p.tone !== "success")
    .map(({ item, left, tone }) => ({ item, used: 1 - left, tone }))
    .sort((a, b) => b.used - a.used);
}

/** One service in a 36px ring; the arc grows clockwise from the top as it wears out. */
function DueRing({ item, used, tone }: Due) {
  const { t, lang } = useLocaleContext();
  const name = itemName(item, lang);
  const picture = servicePicture(item.name.en, item.name.az);
  const title = `${name}: ${Math.round(used * 100)}% ${t("worn")}`;
  return (
    <Box position="relative" w={`${SIZE}px`} h={`${SIZE}px`} flexShrink={0} title={title} role="img" aria-label={title}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="#FFFFFF" stroke="#E4E4E4" strokeWidth={STROKE} />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={RING[tone]}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${Math.max(0.04, used) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </svg>
      {picture ? (
        <Image src={picture} alt="" position="absolute" inset="6px" w="24px" h="24px" objectFit="contain" />
      ) : (
        <Flex position="absolute" inset={0} align="center" justify="center" color="fg.secondary">
          <WrenchIcon size={16} />
        </Flex>
      )}
    </Box>
  );
}

/**
 * The Maintenance column of My Cars, from the car's maintenance schedule: rings for the services that are
 * due soon or now; "All good" when nothing is; "Not calculated" when the car has no schedule yet.
 */
export function MaintenanceStatus({ vehicle }: { vehicle: Pick<Vehicle, "id" | "mileageKm"> }) {
  const { t } = useLocaleContext();
  const schedule = useSchedule(vehicle.id);

  if (schedule.isPending) {
    return (
      <Flex gap="2px" aria-label={t("Loading maintenance")} role="status">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} w={`${SIZE}px`} h={`${SIZE}px`} borderRadius="full" />
        ))}
      </Flex>
    );
  }
  if (schedule.isError) return <Text textStyle="prS.regular" color="fg.placeholder">—</Text>;

  const scheduled = schedule.data.items.some((item) => !item.hidden && item.next);
  if (!scheduled) {
    return (
      <Text textStyle="prS.regular" color="fg.secondary">
        {t("Not calculated")}
      </Text>
    );
  }

  const due = dueServices(schedule.data.items, vehicle.mileageKm);
  if (due.length === 0) {
    return (
      <Flex as="span" display="inline-flex" align="center" gap="4px" px="10px" h="28px" borderRadius="full" bg="#ECFDF3" color="fg.success" textStyle="caption.semibold">
        <CheckIcon size={14} />
        {t("All good")}
      </Flex>
    );
  }

  const rest = due.length - MAX_SHOWN;
  return (
    <Flex gap="2px" align="center">
      {due.slice(0, MAX_SHOWN).map((d) => (
        <DueRing key={d.item.id} {...d} />
      ))}
      {rest > 0 && (
        <Flex w={`${SIZE}px`} h={`${SIZE}px`} borderRadius="full" borderWidth="1.5px" borderColor="border.secondary" bg="surface.primary" align="center" justify="center" textStyle="caption.semibold" color="fg.primary" title={`+${rest}`}>
          +{rest}
        </Flex>
      )}
    </Flex>
  );
}
