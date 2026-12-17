import { chakra, Dialog, Flex, IconButton, Portal, Stack, Text } from "@chakra-ui/react";
import { useState, type FormEvent, type ReactNode } from "react";
import { useT } from "../i18n/LocaleContext";
import { ConfirmDialog } from "./ConfirmDialog";
import { CloseIcon } from "./icons";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";

type Props = {
  open: boolean;
  title: string;
  /** Grey line under the title (Figma: Set Drivetrain). */
  description?: string;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  submitLabel: string;
  /** With a Cancel button, the two buttons share the row; without one, the submit button is full width. */
  withCancel?: boolean;
  submitting?: boolean;
  /** Error that belongs to no single field, shown above the buttons. */
  formError?: string;
  /** Unsaved changes: closing asks "Discard changes?" first. */
  dirty?: boolean;
  /** Under the buttons, after a divider (Figma: Car details › Delete car). */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Pop-up form of the business panel (Figma: Add schedule, Edit schedule, Update details, Edit mileage,
 * Set Drivetrain): 480px, grey, H3 title with a close button, fields, then the buttons.
 */
export function FormDialog({ open, title, description, onClose, onSubmit, submitLabel, withCancel, submitting, formError, dirty, footer, children }: Props) {
  const t = useT();
  const [askDiscard, setAskDiscard] = useState(false);

  const requestClose = () => {
    if (submitting) return;
    if (dirty) setAskDiscard(true);
    else onClose();
  };

  return (
    <Dialog.Root open={open} onOpenChange={(e) => !e.open && requestClose()} placement="center" motionPreset="scale" scrollBehavior="outside" lazyMount unmountOnExit>
      <Portal>
        <Dialog.Backdrop bg="rgba(18,18,18,.4)" />
        <Dialog.Positioner px="16px" py="24px">
          <Dialog.Content w="full" maxW="480px" p={{ base: "24px", sm: "32px" }} bg="bg.page" borderRadius="card" boxShadow="none">
            <chakra.form onSubmit={onSubmit} noValidate display="flex" flexDirection="column" gap="32px">
              <Stack gap="8px">
                <Flex justify="space-between" align="center" gap="16px">
                  <Dialog.Title textStyle="h3" color="fg.primary">
                    {title}
                  </Dialog.Title>
                  <IconButton type="button" aria-label={t("Close")} variant="ghost" size="sm" color="fg.primary" borderRadius="full" onClick={requestClose}>
                    <CloseIcon size={24} />
                  </IconButton>
                </Flex>
                {description && (
                  <Dialog.Description textStyle="prM.regular" color="fg.secondary">
                    {description}
                  </Dialog.Description>
                )}
              </Stack>

              {children}

              <Stack gap="12px">
                {formError && (
                  <Text role="alert" fontSize="13px" color="fg.danger">
                    {formError}
                  </Text>
                )}
                <Flex gap="12px" wrap="wrap">
                  {withCancel && (
                    <SecondaryButton type="button" flex="1 0 auto" h="56px" px="24px" onClick={requestClose} disabled={submitting}>
                      {t("Cancel")}
                    </SecondaryButton>
                  )}
                  <PrimaryButton type="submit" flex="1 0 auto" h="56px" px="24px" disabled={submitting} aria-busy={submitting || undefined}>
                    {submitting ? t("Please wait…") : submitLabel}
                  </PrimaryButton>
                </Flex>
                {footer && (
                  <Flex justify="center" pt="12px" mt="4px" borderTopWidth="1px" borderColor="border.secondary">
                    {footer}
                  </Flex>
                )}
              </Stack>
            </chakra.form>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>

      <ConfirmDialog
        open={askDiscard}
        title={t("Discard changes?")}
        description={t("Are you sure you want to discard your changes?")}
        secondary={{
          label: t("Discard changes"),
          onClick: () => {
            setAskDiscard(false);
            onClose();
          },
        }}
        primary={{ label: t("Keep editing"), onClick: () => setAskDiscard(false) }}
        onDismiss={() => setAskDiscard(false)}
      />
    </Dialog.Root>
  );
}
