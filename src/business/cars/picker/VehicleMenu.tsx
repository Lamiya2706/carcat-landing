import { Button, Menu, Portal, Text } from "@chakra-ui/react";
import { ChevronDownIcon } from "../../components/icons";
import { useT } from "../../i18n/LocaleContext";
import type { Vehicle } from "../types";

type Props = { cars: Vehicle[]; selected: Vehicle; onSelect: (id: string) => void };

/** The car switch at the right of the page heading (Figma: "Toyota Camry ⌄"). Lists every car with its plate. */
export function VehicleMenu({ cars, selected, onSelect }: Props) {
  const t = useT();
  return (
    <Menu.Root positioning={{ placement: "bottom-end" }}>
      <Menu.Trigger asChild>
        <Button
          h="48px"
          pl="20px"
          pr="16px"
          gap="8px"
          borderRadius="full"
          bg="surface.primary"
          color="fg.primary"
          textStyle="prM.semibold"
          aria-label={`${t("Choose a car")}: ${selected.make} ${selected.model}, ${selected.plate}`}
          _hover={{ bg: "surface.fieldHover" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
        >
          {selected.make} {selected.model}
          <ChevronDownIcon size={20} />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="240px" maxH="360px" overflowY="auto" p="8px" borderRadius="16px" bg="surface.primary" boxShadow="0 8px 24px rgba(18,18,18,.12)">
            <Menu.RadioItemGroup value={selected.id} onValueChange={(e) => onSelect(e.value)}>
              {cars.map((car) => (
                <Menu.RadioItem key={car.id} value={car.id} px="12px" py="8px" borderRadius="12px" gap="12px" cursor="pointer" _highlighted={{ bg: "surface.secondary" }}>
                  <Text flex="1" textStyle="prS.medium" color="fg.primary">
                    {car.make} {car.model}
                  </Text>
                  <Text textStyle="caption.regular" color="fg.secondary">
                    {car.plate}
                  </Text>
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
