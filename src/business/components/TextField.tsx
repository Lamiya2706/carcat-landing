import { chakra, Flex, Text } from "@chakra-ui/react";
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { FieldBody, FieldError, FieldIcon, FieldShell, FloatingLabel, type FieldVariant } from "./FieldShell";
import { CloseIcon } from "./icons";

/**
 * Text input from the CarCat Business Figma "Input" component.
 * States: default, hover, focus (floating label + border), filled (label stays up, optional clear button),
 * error (red border + message), disabled.
 */
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "prefix" | "size"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  variant?: FieldVariant;
  /** Shown before the value once the label has floated up, e.g. "+994". */
  prefix?: ReactNode;
  /** Shown after the value once the label has floated up, e.g. "km". */
  suffix?: ReactNode;
  /** Icon at the start of the field, always shown (Figma: speedometer on mileage fields). */
  icon?: ReactNode;
  /** Element at the end of the field, e.g. a show-password button. */
  end?: ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  error?: string;
};

/**
 * Browser autofill: keep the field's own colours (no blue/yellow box) and tell React when it happens,
 * through an animation that only :-webkit-autofill starts (keyframes in theme/system.ts).
 */
const autofillCss = {
  animation: "ccbAutofillOff 1ms",
  "&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus": {
    animation: "ccbAutofillOn 1ms",
    WebkitTextFillColor: "var(--chakra-colors-fg-primary)",
    caretColor: "var(--chakra-colors-fg-primary)",
    // the autofill background can't be overridden, only delayed for ever
    transition: "background-color 600000s 0s, color 600000s 0s",
  },
} as const;

export const TextField = forwardRef<HTMLInputElement, Props>(function TextField(
  { label, value, onChange, variant = "grey", icon, prefix, suffix, end, clearable, clearLabel = "Clear", error, disabled, placeholder, id, onFocus, onBlur, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const [focused, setFocused] = useState(false);
  // the browser can fill a field (e.g. a saved password) before the page may read it: the label must still float
  const [autofilled, setAutofilled] = useState(false);
  const raised = focused || value !== "" || autofilled;

  return (
    <Flex direction="column" gap="6px">
      <FieldShell variant={variant} focused={focused} invalid={Boolean(error)} disabled={disabled}>
        {icon && <FieldIcon>{icon}</FieldIcon>}
        <FieldBody raised={raised} label={<FloatingLabel htmlFor={inputId} raised={raised}>{label}</FloatingLabel>}>
          {prefix && raised && <Affix>{prefix}</Affix>}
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
            onAnimationStart={(e) => {
              if (e.animationName === "ccbAutofillOn") setAutofilled(true);
              if (e.animationName === "ccbAutofillOff") setAutofilled(false);
            }}
            css={autofillCss}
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
          {suffix && raised && value && <Affix muted>{suffix}</Affix>}
        </FieldBody>
        {end}
        {clearable && value && !focused && !disabled && (
          <FieldIconButton label={clearLabel} onClick={() => onChange("")}>
            <CloseIcon size={20} />
          </FieldIconButton>
        )}
      </FieldShell>
      <FieldError id={messageId} message={error} />
    </Flex>
  );
});

const Affix = ({ muted, children }: { muted?: boolean; children: ReactNode }) => (
  <Text as="span" fontSize="16px" color={muted ? "fg.secondary" : "fg.primary"} flexShrink={0}>
    {children}
  </Text>
);

/** Small icon button that sits inside a field (clear, show password). */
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
