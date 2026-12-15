import { Box, Button, chakra, Flex, Stack, Table, Text, VisuallyHidden } from "@chakra-ui/react";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDownIcon, ChevronRightIcon, DragIcon, SortIcon } from "../components/icons";
import { useLocaleContext } from "../i18n/LocaleContext";
import { CarPhoto } from "./CarPhoto";
import { CopyVin } from "./CopyVin";
import { formatEngine, formatMileage, formatYearBody } from "./format";
import { MaintenanceStatus } from "./MaintenanceStatus";
import { PlateChip } from "./PlateChip";
import type { MileageSort, Vehicle } from "./types";

type Props = {
  vehicles: Vehicle[];
  detailsHref: (vehicle: Vehicle) => string;
  busy?: boolean;
  /** Drag-to-reorder by the handle (mouse, touch or keyboard: space, arrows, space). Left out, rows can't be dragged. */
  onMove?: (id: string, toId: string) => void;
  /** Mileage sort shown in its header; a click on the header calls `onSort`. */
  sort?: MileageSort;
  onSort?: () => void;
};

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
export function VehicleTable({ vehicles, detailsHref, busy, onMove, sort, onSort }: Props) {
  const { t } = useLocaleContext();
  // a short move first, so a click on the handle isn't a drag
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const dragEnd = ({ active, over }: DragEndEvent) => {
    if (onMove && over && active.id !== over.id) onMove(String(active.id), String(over.id));
  };
  return (
    <Box overflowX="auto" aria-busy={busy || undefined}>
      <Table.Root minW="1040px" tableLayout="fixed" css={{ borderCollapse: "separate", borderSpacing: 0 }} opacity={busy ? 0.6 : 1} transition="opacity .2s">
        <Table.Header>
          <Table.Row bg="transparent">
            {COLUMNS.map((col) => (
              <Table.ColumnHeader
                key={col.key}
                aria-sort={col.key === "mileage" && sort ? (sort === "mileageAsc" ? "ascending" : "descending") : undefined}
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
                {col.key === "mileage" && onSort ? (
                  <SortHeader label={t(col.label)} sort={sort} onSort={onSort} />
                ) : col.label ? (
                  t(col.label)
                ) : (
                  <VisuallyHidden>{t("Order")}</VisuallyHidden>
                )}
              </Table.ColumnHeader>
            ))}
          </Table.Row>
        </Table.Header>
        <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={dragEnd} accessibility={{ screenReaderInstructions: { draggable: t("Drag to reorder") } }}>
          <SortableContext items={vehicles.map((v) => v.id)} strategy={verticalListSortingStrategy}>
            <Table.Body>
              {vehicles.map((v) => (
                <VehicleRow key={v.id} vehicle={v} href={detailsHref(v)} sortable={Boolean(onMove)} />
              ))}
            </Table.Body>
          </SortableContext>
        </DndContext>
      </Table.Root>
    </Box>
  );
}

/** One car of the table; the whole row opens the car, the handle drags it. */
function VehicleRow({ vehicle: v, href, sortable }: { vehicle: Vehicle; href: string; sortable: boolean }) {
  const { t, lang } = useLocaleContext();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: v.id, disabled: !sortable });
  return (
  <Table.Row
    ref={setNodeRef}
    style={{ transform: CSS.Translate.toString(transform), transition }}
    position="relative"
    zIndex={isDragging ? 1 : undefined}
    boxShadow={isDragging ? "0 8px 24px rgba(18,18,18,.12)" : undefined}
    bg={isDragging ? "surface.primary" : "transparent"}
    cursor="pointer"
    _hover={{ bg: "surface.secondary" }}
    transition="background-color .15s"
    // the whole row opens the car; its own buttons and links (copy VIN, View details) keep their action
    onClick={(e) => {
      if (!(e.target as HTMLElement).closest("a, button, input")) location.assign(href);
    }}
  >
    <Table.Cell {...cellPadding} borderColor="border.secondary" color="fg.secondary" textAlign="center">
      {sortable && (
        <chakra.button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`${t("Drag to reorder")}: ${v.make} ${v.model}, ${v.plate}`}
          display="inline-flex"
          p="6px"
          borderRadius="8px"
          color="fg.secondary"
          cursor={isDragging ? "grabbing" : "grab"}
          touchAction="none"
          _hover={{ bg: "surface.field", color: "fg.primary" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary" }}
        >
          <DragIcon size={20} />
        </chakra.button>
      )}
    </Table.Cell>
    <Table.Cell {...cellPadding} borderColor="border.secondary" py="10px">
      <Flex align="center" gap="12px">
        <Flex position="relative" w="88px" h="52px" flexShrink={0} borderRadius="14px" bg="surface.secondary" align="center" justify="center" overflow="hidden">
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
      <MaintenanceStatus vehicle={v} />
    </Table.Cell>
    <Table.Cell {...cellPadding} borderColor="border.secondary">
      <Button
        asChild
        variant="ghost"
        px="0"
        h="40px"
        gap="4px"
        textStyle="prM.semibold"
        color="fg.primary"
        // text and arrow act as one: the arrow nudges right on hover (an underline covered only the text)
        css={{ "& svg": { transition: "transform .2s" } }}
        _hover={{ bg: "transparent", "& svg": { transform: "translateX(3px)" } }}
      >
        <a href={href} aria-label={`${t("View details")}: ${v.make} ${v.model}, ${v.plate}`}>
          {t("View details")}
          <ChevronRightIcon size={20} />
        </a>
      </Button>
    </Table.Cell>
  </Table.Row>
  );
}

/** "Mileage ⌄": highest first, then lowest first, then the own order again. */
function SortHeader({ label, sort, onSort }: { label: string; sort?: MileageSort; onSort: () => void }) {
  const { t } = useLocaleContext();
  const state = sort === "mileageDesc" ? t("highest first") : sort === "mileageAsc" ? t("lowest first") : t("not sorted");
  return (
    <chakra.button
      type="button"
      onClick={onSort}
      aria-label={`${label}: ${state}`}
      display="inline-flex"
      alignItems="center"
      gap="4px"
      color={sort ? "fg.primary" : "inherit"}
      cursor="pointer"
      _hover={{ color: "fg.primary" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", borderRadius: "4px" }}
    >
      {label}
      {/* ⇅ while unsorted, then an arrow for the direction */}
      {sort ? (
        <Box as="span" display="flex" transition="transform .2s" transform={sort === "mileageAsc" ? "rotate(180deg)" : undefined}>
          <ChevronDownIcon size={16} />
        </Box>
      ) : (
        <Box as="span" display="flex" opacity={0.6}>
          <SortIcon size={16} />
        </Box>
      )}
    </chakra.button>
  );
}
