import { chakra, Flex, Text } from "@chakra-ui/react";
import { forwardRef, useId, useState } from "react";
import { formatDotted, type IsoDate } from "../shared/dates";
import { DatePickerDialog } from "./DatePickerDialog";
import { FieldBody, FieldError, FieldIcon, FieldShell, FloatingLabel } from "./FieldShell";
import { DateIcon } from "./icons";

type Props = {
  id?: string;
  label: string;
  value: IsoDate | "";
  onChange: (date: IsoDate) => void;
  /** Years offered by the wheel. */
  fromYear: number;
  toYear: number;
  disabled?: boolean;
  error?: string;
};

/** Field with a calendar icon that opens "Select date"; shows the date as 25.11.2026 (Figma: date fields). */
export const DateField = forwardRef<HTMLButtonElement, Props>(function DateField({ id, label, value, onChange, fromYear, toYear, disabled, error }, ref) {
  const autoId = useId();
  const buttonId = id ?? autoId;
  const labelId = `${buttonId}-label`;
  const messageId = `${buttonId}-message`;
  const [open, setOpen] = useState(false);
  const raised = value !== "";

  return (
    <Flex direction="column" gap="6px">
      <chakra.button
        ref={ref}
        id={buttonId}
        type="button"
        aria-haspopup="dialog"
        aria-labelledby={labelId}
        aria-describedby={error ? messageId : undefined}
        aria-invalid={error ? true : undefined}
        disabled={disabled}
        onClick={() => setOpen(true)}
        textAlign="left"
        w="full"
        _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px", borderRadius: "field" }}
      >
        <FieldShell variant="white" focused={open} invalid={Boolean(error)} disabled={disabled} cursor={disabled ? "not-allowed" : "pointer"}>
          <FieldIcon>
            <DateIcon size={24} />
          </FieldIcon>
          <FieldBody raised={raised} label={<FloatingLabel id={labelId} raised={raised}>{label}</FloatingLabel>}>
            {raised && (
              <Text as="span" fontSize="16px" color="fg.primary" fontVariantNumeric="tabular-nums">
                {formatDotted(value)}
              </Text>
            )}
          </FieldBody>
        </FieldShell>
      </chakra.button>
      <FieldError id={messageId} message={error} />
      <DatePickerDialog
        open={open}
        value={value}
        fromYear={fromYear}
        toYear={toYear}
        onCancel={() => setOpen(false)}
        onDone={(date) => {
          setOpen(false);
          onChange(date);
        }}
      />
    </Flex>
  );
});
