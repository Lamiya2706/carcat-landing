import { Box, chakra, Flex, Text } from "@chakra-ui/react";
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertIcon, CloseIcon } from "./icons";

/**
 * Text input from the CarCat Business Figma "Input" component.
 * variant: "grey" sits on white cards, "white" sits on grey pages.
 * States: default, hover, focus (floating label + border), filled (label stays up, optional clear button),
 * error (red border + message), disabled.
 */
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "prefix" | "size"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  variant?: "grey" | "white";
  /** Shown before the value once the label has floated up, e.g. "+994". */
  prefix?: ReactNode;
  /** Element at the end of the field, e.g. a show-password button. */
  end?: ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  error?: string;
};

export const TextField = forwardRef<HTMLInputElement, Props>(function TextField(
  { label, value, onChange, variant = "grey", prefix, end, clearable, clearLabel = "Clear", error, disabled, placeholder, id, onFocus, onBlur, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const [focused, setFocused] = useState(false);
  const raised = focused || value !== "";
  const restingBg = variant === "grey" ? "surface.field" : "surface.primary";

  return (
    <Flex direction="column" gap="6px">
      <Flex
        align="center"
        gap="12px"
        minH="56px"
        px="16px"
        borderRadius="field"
        borderWidth="1px"
        borderColor={error ? "fg.danger" : focused ? "border.focus" : "transparent"}
        bg={error || focused ? "surface.primary" : restingBg}
        opacity={disabled ? 0.5 : 1}
        cursor={disabled ? "not-allowed" : "text"}
        transition="background-color .2s, border-color .2s, opacity .2s"
        _hover={disabled || focused || error ? undefined : { bg: "surface.fieldHover" }}
      >
        <Box position="relative" flex="1" minW={0} alignSelf="stretch" display="flex" flexDirection="column" justifyContent="center">
          <chakra.label
            htmlFor={inputId}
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
            {label}
          </chakra.label>
          <Flex align="center" gap="6px" pt={raised ? "16px" : 0}>
            {prefix && raised && (
              <Text as="span" fontSize="16px" color="fg.primary">
                {prefix}
              </Text>
            )}
            <chakra.input
              {...rest}
              ref={ref}
              id={inputId}
              value={value}
              disabled={disabled}
              placeholder={raised ? placeholder : ""}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? messageId : undefined}
              onFocus={(e) => {
                setFocused(true);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                setFocused(false);
                onBlur?.(e);
              }}
              onChange={(e) => onChange(e.target.value)}
              flex="1"
              minW={0}
              h="24px"
              p={0}
              border={0}
              outline={0}
              bg="transparent"
              fontSize="16px"
              color="fg.primary"
              _placeholder={{ color: "fg.placeholder" }}
              _disabled={{ cursor: "not-allowed" }}
            />
          </Flex>
        </Box>
        {end}
        {clearable && value && !focused && !disabled && (
          <FieldIconButton label={clearLabel} onClick={() => onChange("")}>
            <CloseIcon size={20} />
          </FieldIconButton>
        )}
      </Flex>
      {error && (
        <Flex as="p" id={messageId} role="alert" align="center" gap="6px" m={0} fontSize="13px" color="fg.danger">
          <AlertIcon size={16} />
          {error}
        </Flex>
      )}
    </Flex>
  );
});

/** Small icon button that sits inside a TextField (clear, show password). */
export function FieldIconButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <chakra.button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      flex="none"
      display="flex"
      p="4px"
      borderRadius="8px"
      color="fg.label"
      cursor="pointer"
      _hover={{ color: "fg.primary" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary" }}
    >
      {children}
    </chakra.button>
  );
}
