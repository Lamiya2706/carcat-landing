import { Box, Button, Flex, Image, Stack, Table, Text, VisuallyHidden } from "@chakra-ui/react";
import { CarIcon, ChevronRightIcon, DragIcon } from "../components/icons";
import { useLocaleContext } from "../i18n/LocaleContext";
import { CarPhoto } from "./CarPhoto";
import { CopyVin } from "./CopyVin";
import { formatEngine, formatMileage, formatYearBody } from "./format";
import { MaintenanceBadges } from "./MaintenanceBadges";
import { PlateChip } from "./PlateChip";
import type { Vehicle } from "./types";

type Props = { vehicles: Vehicle[]; detailsHref: (vehicle: Vehicle) => string; busy?: boolean };

/** Column widths from the Figma table row (1,104px wide, 16px gaps). */
const COLUMNS = [
  { key: "handle", label: "", w: "48px" },
  { key: "vehicle", label: "Vehicle", w: "235px" },
  { key: "plate", label: "Plate number", w: "166px" },
  { key: "engine", label: "Engine & VIN number", w: "206px" },
  { key: "mileage", label: "Mileage", w: "136px" },
  { key: "maintenance", label: "Maintenance", w: "150px" },
  { key: "details", label: "Details", w: "auto" },
] as const;

const cellPadding = { px: "8px", _first: { pl: "8px" }, _last: { pr: "16px" } };

/** The fleet table of the My Cars page (Figma: Fleet table / Business / Table row). */
export function VehicleTable({ vehicles, detailsHref, busy }: Props) {
  const { t, lang } = useLocaleContext();
  return (
    <Box overflowX="auto" aria-busy={busy || undefined}>
      <Table.Root minW="1040px" tableLayout="fixed" css={{ borderCollapse: "separate", borderSpacing: 0 }} opacity={busy ? 0.6 : 1} transition="opacity .2s">
        <Table.Header>
          <Table.Row bg="transparent">
            {COLUMNS.map((col) => (
              <Table.ColumnHeader
                key={col.key}
                w={col.w}
                h="44px"
                py={0}
                bg="surface.secondary"
                borderBottomWidth="1px"
                borderColor="border.secondary"
                textStyle="caption.semibold"
                color="fg.secondary"
                _first={{ borderStartRadius: "8px", pl: "8px" }}
                _last={{ borderEndRadius: "8px", pr: "16px" }}
                px="8px"
              >
                {col.label ? t(col.label) : <VisuallyHidden>{t("Order")}</VisuallyHidden>}
              </Table.ColumnHeader>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {vehicles.map((v) => (
            <Table.Row
              key={v.id}
              bg="transparent"
              cursor="pointer"
              _hover={{ bg: "surface.secondary" }}
              transition="background-color .15s"
              // the whole row opens the car; its own buttons and links (copy VIN, View details) keep their action
              onClick={(e) => {
                if (!(e.target as HTMLElement).closest("a, button, input")) location.assign(detailsHref(v));
              }}
            >
              <Table.Cell {...cellPadding} borderColor="border.secondary" color="fg.secondary" textAlign="center">
                <DragIcon size={20} />
              </Table.Cell>
              <Table.Cell {...cellPadding} borderColor="border.secondary" py="10px">
                <Flex align="center" gap="12px">
                  <Flex w="88px" h="52px" flexShrink={0} borderRadius="14px" bg="surface.secondary" align="center" justify="center" overflow="hidden">
                    <CarPhoto vehicle={v} iconSize={28} alt="" w="76px" h="auto" loading="lazy" />
                  </Flex>
                  <Stack gap={0} minW={0}>
                    <Text textStyle="prM.semibold" color="fg.primary" truncate>
                      {v.make} {v.model}
                    </Text>
                    <Text textStyle="prS.regular" color="fg.secondary" truncate>
                      {formatYearBody(v, t)}
                    </Text>
                  </Stack>
                </Flex>
              </Table.Cell>
              <Table.Cell {...cellPadding} borderColor="border.secondary">
                <PlateChip plate={v.plate} />
              </Table.Cell>
              <Table.Cell {...cellPadding} borderColor="border.secondary">
                <Stack gap="2px">
                  <Text textStyle="prS.medium" fontWeight="400" color="fg.primary">
                    {formatEngine(v, t)}
                  </Text>
                  <CopyVin vin={v.vin} />
                </Stack>
              </Table.Cell>
              <Table.Cell {...cellPadding} borderColor="border.secondary" textStyle="prS.medium" color="fg.primary">
                {formatMileage(v.mileageKm, lang)}
              </Table.Cell>
              <Table.Cell {...cellPadding} borderColor="border.secondary">
                <MaintenanceBadges items={v.maintenance} />
              </Table.Cell>
              <Table.Cell {...cellPadding} borderColor="border.secondary">
                <Button
                  asChild
                  variant="ghost"
                  px="0"
                  h="40px"
                  gap="8px"
                  textStyle="prM.semibold"
                  color="fg.primary"
                  _hover={{ bg: "transparent", textDecoration: "underline", textUnderlineOffset: "4px" }}
                >
                  <a href={detailsHref(v)} aria-label={`${t("View details")}: ${v.make} ${v.model}, ${v.plate}`}>
                    {t("View details")}
                    <ChevronRightIcon size={20} />
                  </a>
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}
