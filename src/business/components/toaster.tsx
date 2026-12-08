import { createToaster, Toast, Toaster as ChakraToaster, Portal } from "@chakra-ui/react";

/** One toaster for the business panel. Call `toaster.create({ title })` anywhere. */
export const toaster = createToaster({ placement: "bottom-end", pauseOnPageIdle: true });

export function Toaster() {
  return (
    <Portal>
      <ChakraToaster toaster={toaster} insetInline={{ mdDown: "4" }}>
        {(toast) => (
          <Toast.Root width={{ md: "sm" }} bg="action.primary" color="fg.inverse" borderRadius="16px">
            <Toast.Title textStyle="prS.medium">{toast.title}</Toast.Title>
            {toast.description && <Toast.Description textStyle="caption.regular">{toast.description}</Toast.Description>}
            <Toast.CloseTrigger />
          </Toast.Root>
        )}
      </ChakraToaster>
    </Portal>
  );
}
