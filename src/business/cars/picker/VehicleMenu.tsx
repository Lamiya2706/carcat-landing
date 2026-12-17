import { Box, Button, chakra, Flex, IconButton, Popover, Portal, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { CheckIcon, ChevronDownIcon, CloseIcon, SearchIcon } from "../../components/icons";
import { useT } from "../../i18n/LocaleContext";
import type { Vehicle } from "../types";

type Props = { cars: Vehicle[]; selected: Vehicle; onSelect: (id: string) => void };

const carName = (car: Vehicle) => `${car.make} ${car.model}`;

/** Cars whose make, model or plate contains the query (case and spaces ignored). */
export function filterCars(cars: Vehicle[], query: string): Vehicle[] {
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return cars;
  const plain = q.replace(/[\s-]/g, "");
  return cars.filter(
    (car) => carName(car).toLowerCase().includes(q) || car.plate.toLowerCase().replace(/[\s-]/g, "").includes(plain),
  );
}

/**
 * The car switch at the right of the page heading (Figma 7117:29602: "Toyota Camry ⌃" opens
 * "Select a Vehicle" with a search field and a list of cars, name over plate, the chosen one ticked).
 */
export function VehicleMenu({ cars, selected, onSelect }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const shown = useMemo(() => filterCars(cars, query), [cars, query]);

  const choose = (id: string) => {
    onSelect(id);
    setOpen(false);
    // the next open starts with the full list (closing this way skips onOpenChange)
    setQuery("");
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(e) => {
        setOpen(e.open);
        if (!e.open) setQuery("");
      }}
      positioning={{ placement: "bottom-end", gutter: 8 }}
      initialFocusEl={() => document.getElementById("ccb-car-search")}
    >
      <Popover.Trigger asChild>
        <Button
          h="48px"
          pl="20px"
          pr="16px"
          gap="8px"
          borderRadius="full"
          bg="surface.primary"
          color="fg.primary"
          textStyle="prM.semibold"
          aria-label={`${t("Choose a car")}: ${carName(selected)}, ${selected.plate}`}
          _hover={{ bg: "surface.fieldHover" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
        >
          {carName(selected)}
          <Box as="span" display="inline-flex" transition="transform 200ms" transform={open ? "rotate(180deg)" : undefined}>
            <ChevronDownIcon size={20} />
          </Box>
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content
            w="344px"
            maxW="calc(100vw - 32px)"
            p="16px"
            pb="8px"
            borderRadius="24px"
            bg="surface.primary"
            boxShadow="0 12px 32px rgba(18,18,18,.12)"
            aria-label={t("Select a vehicle")}
          >
            <Flex align="center" justify="space-between" mb="16px">
              <Text textStyle="prM.semibold" color="fg.primary">
                {t("Select a vehicle")}
              </Text>
              <Popover.CloseTrigger asChild>
                <IconButton aria-label={t("Close")} variant="ghost" size="sm" borderRadius="full" color="fg.primary" _hover={{ bg: "surface.secondary" }}>
                  <CloseIcon size={20} />
                </IconButton>
              </Popover.CloseTrigger>
            </Flex>

            <Flex align="center" gap="8px" h="44px" px="14px" mb="8px" borderRadius="16px" bg="surface.field" color="fg.secondary" _focusWithin={{ boxShadow: "inset 0 0 0 1px {colors.border.primary}" }}>
              <SearchIcon size={20} />
              <chakra.input
                id="ccb-car-search"
                type="search"
                flex="1"
                minW="0"
                bg="transparent"
                border="none"
                outline="none"
                textStyle="prS.regular"
                color="fg.primary"
                _placeholder={{ color: "fg.placeholder" }}
                placeholder={t("Search by model or plate")}
                aria-label={t("Search by model or plate")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && shown.length > 0) choose(shown[0].id);
                }}
              />
            </Flex>

            <Box
              as="ul"
              role="listbox"
              aria-label={t("Your cars")}
              maxH="300px"
              overflowY="auto"
              mx="-8px"
              css={{ scrollbarWidth: "thin" }}
            >
              {shown.map((car, i) => {
                const active = car.id === selected.id;
                return (
                  <Box as="li" key={car.id} listStyleType="none" borderTopWidth={i === 0 ? 0 : "1px"} borderColor="border.secondary">
                    <chakra.button
                      type="button"
                      role="option"
                      aria-selected={active}
                      display="flex"
                      alignItems="center"
                      gap="12px"
                      w="full"
                      py="10px"
                      px="8px"
                      textAlign="left"
                      borderRadius="12px"
                      cursor="pointer"
                      transition="background-color 150ms"
                      _hover={{ bg: "surface.secondary" }}
                      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "-2px" }}
                      onClick={() => choose(car.id)}
                    >
                      <Box flex="1" minW="0">
                        <Text textStyle="prS.medium" color="fg.primary" truncate>
                          {carName(car)}
                        </Text>
                        <Text textStyle="caption.regular" color="fg.secondary">
                          {car.plate}
                        </Text>
                      </Box>
                      {active && <CheckIcon size={20} />}
                    </chakra.button>
                  </Box>
                );
              })}
              {shown.length === 0 && (
                <Text as="li" listStyleType="none" py="16px" textAlign="center" textStyle="prS.regular" color="fg.secondary">
                  {t("No cars match your search.")}
                </Text>
              )}
            </Box>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
