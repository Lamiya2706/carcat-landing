import { Button, type ButtonProps } from "@chakra-ui/react";
import { forwardRef } from "react";

/** Black pill button (Figma: Button master, primary). Height 48 by default; pass h for other sizes. */
export const PrimaryButton = forwardRef<HTMLButtonElement, ButtonProps>(function PrimaryButton(props, ref) {
  return (
    <Button
      ref={ref}
      h="48px"
      px="16px"
      borderRadius="full"
      bg="action.primary"
      color="fg.inverse"
      textStyle="prM.semibold"
      transition="transform .2s, opacity .2s"
      _hover={{ transform: "translateY(-1px)" }}
      _disabled={{ opacity: 0.45, cursor: "not-allowed", transform: "none" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
      {...props}
    />
  );
});
