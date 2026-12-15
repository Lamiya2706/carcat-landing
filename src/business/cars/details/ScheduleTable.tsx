import { Box, Flex, Image, Stack, Table, Text } from "@chakra-ui/react";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useLocaleContext } from "../../i18n/LocaleContext";
import { WrenchIcon } from "../../components/icons";
import { formatDate, formatDuration, formatMileage, formatMonths } from "../format";
import { servicePicture } from "../schedule/catalog";
import { hiddenLast, serviceProgress } from "../schedule/progress";
import { useFlipAnimation } from "../../shared/useFlipAnimation";
import { Fragment } from "react";
import { itemName, type ScheduleItem, type ServicePoint } from "../schedule/types";
import { ScheduleRowActions, type RowAction } from "./ScheduleRowActions";
import { ServiceProgressBar } from "./ServiceProgressBar";

type Props = {
  items: ScheduleItem[];
  mileageKm: number;
  onBook: (itemId: string) => void;
  onAction: (itemId: string, action: RowAction) => void;
};

/** Column widths from the Figma table (1,104px wide). */
const COLUMNS = [
  { key: "item", label: "Maintenance item", w: "200px" },
  { key: "interval", label: "Service interval", w: "160px" },
  { key: "progress", label: "Service progress", w: "230px" },
  { key: "last", label: "Last Service", w: "150px" },
  { key: "next", label: "Next Service", w: "150px" },
  { key: "actions", label: "Actions", w: "210px" },
] as const;

const cell = {
  px: "8px",
  py: "20px",
  borderColor: "border.secondary",
  verticalAlign: "middle",
} as const;

/**
 * "Car schedule": one row per service item (Figma: Maintenance table). Hidden items collapse to a grey row
 * at the end of the table; rows glide to their new place when an item is hidden or shown.
 */
export function ScheduleTable({
  items: unordered,
  mileageKm,
  onBook,
  onAction,
}: Props) {
  const { t, lang } = useLocaleContext();
  const items = hiddenLast(unordered);
  const flip = useFlipAnimation();
  const two = (top: string, bottom: string) => (
    <Stack gap="6px" textStyle="prM.regular" color="fg.primary">
      <Text>{top}</Text>
      <Text>{bottom}</Text>
    </Stack>
  );
  const point = (p: ServicePoint | null, empty: string) =>
    p
      ? two(formatMileage(p.km, lang), p.date ? formatDate(p.date, lang) : "—")
      : two(empty, "-");

  return (
    <Box overflowX="auto">
      <Table.Root
        minW="1100px"
        tableLayout="fixed"
        css={{ borderCollapse: "separate", borderSpacing: 0 }}
      >
        <Table.Header>
          <Table.Row bg="transparent">
            {COLUMNS.map((col) => (
              <Table.ColumnHeader
                key={col.key}
                w={col.w}
                h="56px"
                py={0}
                px="8px"
                bg="surface.secondary"
                borderBottomWidth={0}
                textStyle="caption.regular"
                fontWeight="500"
                color="fg.secondary"
                _first={{ borderStartRadius: "12px", pl: "18px" }}
                _last={{ borderEndRadius: "12px" }}
              >
                {t(col.label)}
              </Table.ColumnHeader>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items.map((item, i) => {
            const label = itemName(item, lang);
            const name = <PartName item={item} label={label} />;
            if (item.hidden) {
              return (
                <Fragment key={item.id}>
                  {i > 0 && (
                    <Table.Row bg="transparent" aria-hidden="true">
                      <Table.Cell
                        colSpan={6}
                        h="8px"
                        p={0}
                        borderBottomWidth={0}
                      />
                    </Table.Row>
                  )}
                  <Table.Row ref={flip(item.id)} bg="transparent">
                    <Table.Cell
                      colSpan={5}
                      {...cell}
                      py="12px"
                      pl="18px"
                      bg="surface.secondary"
                      borderStartRadius="12px"
                      borderBottomWidth={0}
                    >
                      {name}
                    </Table.Cell>
                    <Table.Cell
                      {...cell}
                      py="12px"
                      bg="surface.secondary"
                      borderEndRadius="12px"
                      borderBottomWidth={0}
                    >
                      <PrimaryButton
                        onClick={() => onAction(item.id, "show")}
                      >
                        {t("Show details")}
                      </PrimaryButton>
                    </Table.Cell>
                  </Table.Row>
                </Fragment>
              );
            }
            const scheduled = item.next !== null;
            const lastRow = i === items.length - 1 || items[i + 1]?.hidden;
            const border = lastRow ? { borderBottomWidth: 0 } : {};
            return (
              <Table.Row
                key={item.id}
                ref={flip(item.id)}
                bg="transparent"
                cursor={item.editable ? "pointer" : undefined}
                // the empty bar dashes share the hover colour, so they darken to stay visible
                _hover={item.editable ? { bg: "surface.secondary", "& [data-track]": { bg: "surface.fieldHover" } } : undefined}
                // clicking the row edits the service (or adds its schedule); its buttons and menu keep their own action
                onClick={(e) => {
                  if (item.editable && !(e.target as HTMLElement).closest("a, button, [role=menu], [role=menuitem]")) onAction(item.id, scheduled ? "edit" : "add");
                }}
              >
                <Table.Cell {...cell} {...border} pl="18px">
                  {name}
                </Table.Cell>
                <Table.Cell {...cell} {...border}>
                  {item.interval
                    ? two(formatMileage(item.interval.km, lang), formatMonths(item.interval.months, t))
                    : item.last?.date && item.next?.date
                    ? two(
                        formatMileage(item.next.km - item.last.km, lang),
                        formatDuration(item.last.date, item.next.date, t),
                      )
                    : scheduled
                      ? two("—", "—")
                      : two(formatMileage(0, lang), `0 ${t("days")}`)}
                </Table.Cell>
                <Table.Cell {...cell} {...border}>
                  <ServiceProgressBar
                    progress={serviceProgress(item, mileageKm)}
                  />
                </Table.Cell>
                <Table.Cell {...cell} {...border}>
                  {point(
                    item.last,
                    scheduled ? t("Never serviced") : t("Not scheduled"),
                  )}
                </Table.Cell>
                <Table.Cell {...cell} {...border}>
                  {point(item.next, t("Not scheduled"))}
                </Table.Cell>
                <Table.Cell {...cell} {...border}>
                  <Flex align="center" gap="16px">
                    <PrimaryButton onClick={() => onBook(item.id)}>
                      {t("Book service")}
                    </PrimaryButton>
                    <ScheduleRowActions
                      partLabel={label}
                      scheduled={scheduled}
                      editable={item.editable}
                      onAction={(action) => onAction(item.id, action)}
                    />
                  </Flex>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}

function PartName({ item, label }: { item: ScheduleItem; label: string }) {
  const picture = servicePicture(item.name.en, item.name.az);
  return (
    <Flex align="center" gap="12px">
      <Flex w="28px" h="28px" align="center" justify="center" flexShrink={0} color="fg.secondary">
        {picture ? <Image src={picture} alt="" maxW="28px" maxH="28px" mixBlendMode="multiply" /> : <WrenchIcon size={22} />}
      </Flex>
      <Text textStyle="prM.regular" color="fg.primary">
        {label}
      </Text>
    </Flex>
  );
}
