import { Dialog, Flex, Portal, Stack } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";

type Action = { label: string; onClick: () => void };

type Props = {
  open: boolean;
  title: string;
  description: string;
  /** White button on the left, e.g. Cancel or Discard changes. */
  secondary: Action;
  /** Black button on the right, e.g. Yes, delete or Keep editing. */
  primary: Action & { busy?: boolean };
  /** Esc, the backdrop: usually the same as the safe choice. */
  onDismiss: () => void;
  /** Optional icon above the title (Figma: Log out). */
  icon?: ReactNode;
};

/** Centred yes/no pop-up (Figma: Delete schedule?, Discard changes?, Delete this car?). 400px wide. */
export function ConfirmDialog({ open, title, description, secondary, primary, onDismiss, icon }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(e) => !e.open && onDismiss()} placement="center" motionPreset="scale" role="alertdialog" lazyMount unmountOnExit>
      <Portal>
        <Dialog.Backdrop bg="rgba(18,18,18,.4)" />
        <Dialog.Positioner px="16px">
          <Dialog.Content w="full" maxW="400px" p="32px" bg="bg.page" borderRadius="card" boxShadow="none">
            <Stack gap="28px" textAlign="center">
              <Stack gap="8px" align="center">
                {icon && (
                  <Flex w="48px" h="48px" mb="8px" borderRadius="full" bg="surface.primary" align="center" justify="center" color="fg.primary">
                    {icon}
                  </Flex>
                )}
                <Dialog.Title textStyle="h3" color="fg.primary">
                  {title}
                </Dialog.Title>
                <Dialog.Description textStyle="prM.regular" color="fg.secondary">
                  {description}
                </Dialog.Description>
              </Stack>
              <Flex gap="12px" wrap="wrap">
                <SecondaryButton flex="1 0 auto" h="56px" px="24px" onClick={secondary.onClick} disabled={primary.busy}>
                  {secondary.label}
                </SecondaryButton>
                <PrimaryButton flex="1 0 auto" h="56px" px="24px" onClick={primary.onClick} disabled={primary.busy} aria-busy={primary.busy || undefined}>
                  {primary.label}
                </PrimaryButton>
              </Flex>
            </Stack>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
