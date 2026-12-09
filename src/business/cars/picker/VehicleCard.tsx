import { Box, chakra, Flex, Image, Stack, Text } from "@chakra-ui/react";
import { forwardRef } from "react";
import { CarIcon, DateIcon, GaugeIcon } from "../../components/icons";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { formatMileage } from "../format";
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

/** One car in the Maintenance / Digital history carousel (Figma: 300×216 card; the chosen one has a grey border). */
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
      h="216px"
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
      transition="border-color .2s"
      _hover={{ borderColor: selected ? "border.primary" : "border.secondary" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
    >
      <Flex justify="space-between" align="flex-start" w="full">
        <Flex w="150px" h="64px" align="center" justify="center">
          {v.imageUrl ? (
            <Image src={v.imageUrl} alt="" maxW="124px" h="60px" objectFit="contain" />
          ) : (
            <Box color="fg.placeholder">
              <CarIcon size={40} />
            </Box>
          )}
        </Flex>
        <ServiceBadgeStack badges={v.serviceBadges ?? []} />
      </Flex>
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
        <Fact icon={<DateIcon size={20} />} label={t("Year")} value={String(v.year)} align="end" />
      </Flex>
    </chakra.button>
  );
});
