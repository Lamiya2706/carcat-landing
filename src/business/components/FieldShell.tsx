import { Box, chakra, Flex, type FlexProps } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { AlertIcon } from "./icons";

export type FieldVariant = "grey" | "white";

type ShellProps = FlexProps & {
  variant: FieldVariant;
  focused: boolean;
  invalid: boolean;
  disabled?: boolean;
};

/**
 * The 56px box shared by TextField and SelectField (Figma: Input).
 * grey rests on white cards, white rests on grey pages; focus and error turn it white with a border.
 */
export function FieldShell({ variant, focused, invalid, disabled, children, ...rest }: ShellProps) {
  const restingBg = variant === "grey" ? "surface.field" : "surface.primary";
  return (
    <Flex
      align="center"
      gap="12px"
      minH="56px"
      px="16px"
      borderRadius="field"
      borderWidth="1px"
      borderColor={invalid ? "fg.danger" : focused ? "border.focus" : "transparent"}
      bg={invalid || focused ? "surface.primary" : restingBg}
      opacity={disabled ? 0.5 : 1}
      cursor={disabled ? "not-allowed" : "text"}
      transition="background-color .2s, border-color .2s, opacity .2s"
      _hover={disabled || focused || invalid ? undefined : { bg: "surface.fieldHover" }}
      {...rest}
    >
      {children}
    </Flex>
  );
}

/** Label that sits in the middle of an empty field and moves up (11px) once it has a value or focus. */
export function FloatingLabel({ htmlFor, id, raised, children }: { htmlFor?: string; id?: string; raised: boolean; children: ReactNode }) {
  return (
    <chakra.label
      htmlFor={htmlFor}
      id={id}
      position="absolute"
      left={0}
      top={raised ? "9px" : "50%"}
      transform={raised ? "none" : "translateY(-50%)"}
      fontSize={raised ? "11px" : "16px"}
      color="fg.label"
      pointerEvents="none"
      whiteSpace="nowrap"
      overflow="hidden"
      textOverflow="ellipsis"
      maxW="full"
      transition="top .2s cubic-bezier(.2,.8,.2,1), font-size .2s, transform .2s"
    >
      {children}
    </chakra.label>
  );
}

/** The area inside the shell that holds the floating label and the value line. */
export function FieldBody({ raised, label, children }: { raised: boolean; label: ReactNode; children: ReactNode }) {
  return (
    <Box position="relative" flex="1" minW={0} alignSelf="stretch" display="flex" flexDirection="column" justifyContent="center">
      {label}
      <Flex align="center" gap="6px" pt={raised ? "16px" : 0} minH="24px">
        {children}
      </Flex>
    </Box>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <Flex as="p" id={id} role="alert" align="center" gap="6px" m={0} fontSize="13px" color="fg.danger">
      <AlertIcon size={16} />
      {message}
    </Flex>
  );
}

/** Icon at the start of a field (Figma: calendar, speedometer, gearbox). */
export function FieldIcon({ children }: { children: ReactNode }) {
  return (
    <Box as="span" display="flex" flexShrink={0} color="fg.primary" aria-hidden="true">
      {children}
    </Box>
  );
}
