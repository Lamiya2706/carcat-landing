import { Button, Dialog, Portal, Stack, Text } from "@chakra-ui/react";
import { SuccessBadge } from "../../components/SuccessBadge";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useT } from "../../i18n/LocaleContext";
import type { Vehicle } from "../types";

type Props = { vehicle: Vehicle | null; onViewCar: () => void; onAddAnother: () => void };

/** "Car added successfully" pop-up (Figma: 400px, grey, badge + two buttons). */
export function CarAddedDialog({ vehicle, onViewCar, onAddAnother }: Props) {
  const t = useT();
  return (
    <Dialog.Root open={vehicle !== null} onOpenChange={(e) => !e.open && onViewCar()} placement="center" motionPreset="scale" role="alertdialog">
      <Portal>
        <Dialog.Backdrop bg="rgba(18,18,18,.4)" />
        <Dialog.Positioner px="16px">
          <Dialog.Content w="full" maxW="400px" p="32px" bg="bg.page" borderRadius="24px" boxShadow="none">
            <Stack gap="28px" textAlign="center">
              <Stack gap="0">
                <SuccessBadge />
                <Dialog.Title textStyle="h3" color="fg.primary">
                  {t("Car added successfully")}
                </Dialog.Title>
                {vehicle && (
                  <Dialog.Description asChild>
                    <Text mt="8px" textStyle="prM.regular" color="fg.secondary">
                      {vehicle.make} {vehicle.model} {vehicle.year} {t("has been added to your garage")}
                    </Text>
                  </Dialog.Description>
                )}
              </Stack>
              <Stack gap="16px">
                <PrimaryButton h="56px" onClick={onViewCar}>
                  {t("View car")}
                </PrimaryButton>
                <Button h="56px" borderRadius="full" bg="surface.primary" color="fg.primary" textStyle="prM.semibold" _hover={{ bg: "surface.field" }} onClick={onAddAnother}>
                  {t("Add another car")}
                </Button>
              </Stack>
            </Stack>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
