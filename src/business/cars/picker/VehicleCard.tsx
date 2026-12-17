import { Box, chakra, Flex, Image, Stack, Text } from "@chakra-ui/react";
import { forwardRef } from "react";
import { CarIcon, DateIcon, GaugeIcon } from "../../components/icons";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { formatMileage } from "../format";
import { CarPhoto } from "../CarPhoto";
import { PlateChip } from "../PlateChip";
import type { Vehicle } from "../types";
import { ServiceBadgeStack } from "./ServiceBadgeStack";

type Props = { vehicle: Vehicle; selected: boolean; onSelect: () => void };

function Fact({ icon, label, value, align }: { icon: React.ReactNode; label: string; value: string; align?: "end" }) {
  return (
    <Flex align="center" gap="8px">
      <Box color="fg.primary">{icon}</Box>
      <Stack gap={0} textAlign={align === "end" ? "end" : "start"}>
        <Text textStyle="caption.regular" color="fg.secondary">
          {label}
        </Text>
        <Text textStyle="prS.medium" color="fg.primary" whiteSpace="nowrap">
          {value}
        </Text>
      </Stack>
    </Flex>
  );
}

/** One car in the Maintenance / Digital history carousel (Figma: 300×216 card, taller here for a bigger photo; the chosen one has a grey border). */
export const VehicleCard = forwardRef<HTMLButtonElement, Props>(function VehicleCard({ vehicle: v, selected, onSelect }, ref) {
  const { t, lang } = useLocaleContext();
  return (
    <chakra.button
      ref={ref}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${v.make} ${v.model}, ${v.plate}`}
      data-selected={selected || undefined}
      w="min(300px, 100%)"
      h="310px"
      flexShrink={0}
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      textAlign="start"
      px="20px"
      py="12px"
      bg="surface.primary"
      borderRadius="card"
      borderWidth="1.5px"
      borderColor={selected ? "border.primary" : "transparent"}
      cursor="pointer"
      scrollSnapAlign="start"
      transition="border-color .35s ease"
      _hover={{ borderColor: selected ? "border.primary" : "border.secondary" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
    >
      {/* the AI photos are square with the car across their middle: cover a wide box so the car (and its
          plate) fills the width instead of sitting small between white sides */}
      <Box position="relative" w="full" maxW="230px" h="170px" mx="auto" borderRadius="12px" overflow="hidden" display="flex" alignItems="center" justifyContent="center">
        <CarPhoto vehicle={v} iconSize={40} alt="" w="full" h="full" objectFit="cover" objectPosition="center 53%" />
        <Box position="absolute" top="0" right="0">
          <ServiceBadgeStack badges={v.serviceBadges ?? []} />
        </Box>
      </Box>
      <Stack gap="4px" w="full" minW={0}>
        <Text textStyle="prM.semibold" color="fg.primary" truncate>
          {v.make} {v.model}
        </Text>
        <Box>
          <PlateChip plate={v.plate} />
        </Box>
      </Stack>
      <Flex justify="space-between" align="center" w="full">
        <Fact icon={<GaugeIcon size={20} />} label={t("Mileage")} value={formatMileage(v.mileageKm, lang)} />
        <Fact icon={<DateIcon size={20} />} label={t("Year")} value={String(v.year)} />
      </Flex>
    </chakra.button>
  );
});
