import { Button, type ButtonProps } from "@chakra-ui/react";
import { forwardRef } from "react";

/** White pill button (Figma: Button master, secondary), e.g. Cancel or Update details. Height 48 by default. */
export const SecondaryButton = forwardRef<HTMLButtonElement, ButtonProps>(function SecondaryButton(props, ref) {
  return (
    <Button
      ref={ref}
      h="48px"
      px="20px"
      borderRadius="full"
      bg="surface.primary"
      color="fg.primary"
      textStyle="prM.semibold"
      _hover={{ bg: "surface.fieldHover" }}
      _disabled={{ opacity: 0.45, cursor: "not-allowed" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
      {...props}
    />
  );
});
