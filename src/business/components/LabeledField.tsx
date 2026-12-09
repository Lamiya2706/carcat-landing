import { chakra, Stack, Text } from "@chakra-ui/react";
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

/**
 * Field with its label above (Figma: Settings › Profile, Support): grey 56px box, 16px radius.
 * Use for forms where the label stays put; TextField is the floating-label variant.
 */
type Common = { label: ReactNode; error?: string; hint?: string };

const box = {
  w: "full",
  px: "16px",
  bg: "surface.secondary",
  color: "fg.primary",
  textStyle: "prM.regular",
  borderRadius: "field",
  borderWidth: "1px",
  borderColor: "transparent",
  outline: "none",
  transition: "border-color .15s, background .15s",
  _placeholder: { color: "fg.placeholder" },
  _hover: { bg: "surface.fieldHover" },
  _focusVisible: { borderColor: "fg.primary", bg: "surface.secondary" },
  _disabled: { color: "fg.primary", cursor: "not-allowed", _hover: { bg: "surface.secondary" } },
  _invalid: { borderColor: "fg.error" },
} as const;

function Frame({ id, label, error, hint, children }: Common & { id: string; children: ReactNode }) {
  return (
    <Stack gap="8px">
      <chakra.label htmlFor={id} textStyle="prS.semibold" color="fg.primary">
        {label}
      </chakra.label>
      {children}
      {(error || hint) && (
        <Text id={`${id}-message`} textStyle="prS.regular" color={error ? "fg.error" : "fg.secondary"} role={error ? "alert" : undefined}>
          {error ?? hint}
        </Text>
      )}
    </Stack>
  );
}

export const LabeledInput = forwardRef<HTMLInputElement, Common & Omit<InputHTMLAttributes<HTMLInputElement>, "size">>(function LabeledInput(
  { label, error, hint, id, ...rest },
  ref,
) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Frame id={fieldId} label={label} error={error} hint={hint}>
      <chakra.input
        ref={ref}
        id={fieldId}
        h="56px"
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${fieldId}-message` : undefined}
        {...box}
        {...rest}
      />
    </Frame>
  );
});

export const LabeledTextarea = forwardRef<HTMLTextAreaElement, Common & TextareaHTMLAttributes<HTMLTextAreaElement>>(function LabeledTextarea(
  { label, error, hint, id, rows = 4, ...rest },
  ref,
) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Frame id={fieldId} label={label} error={error} hint={hint}>
      <chakra.textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        py="14px"
        resize="vertical"
        minH="96px"
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${fieldId}-message` : undefined}
        {...box}
        {...rest}
      />
    </Frame>
  );
});
