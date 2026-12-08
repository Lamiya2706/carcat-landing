import { Box, chakra, Stack, Text } from "@chakra-ui/react";
import { useState, type FormEvent } from "react";
import { FormDialog } from "../../../components/FormDialog";
import { useT } from "../../../i18n/LocaleContext";
import { DRIVETRAINS } from "../../schedule/catalog";
import type { Drivetrain } from "../../schedule/types";

type Props = { value: Drivetrain; onClose: () => void; onSave: (drivetrain: Drivetrain) => Promise<unknown> };

/** "Set Drivetrain": three radio cards; the choice adds or removes the axle oil services. */
export function DrivetrainDialog({ value, onClose, onSave }: Props) {
  const t = useT();
  const [choice, setChoice] = useState(value);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (choice === value) return onClose();
    setSaving(true);
    setFailed(false);
    try {
      await onSave(choice);
      onClose();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open
      title={t("Set Drivetrain")}
      description={t("Select your drivetrain type to customize your maintenance schedule")}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Confirm")}
      submitting={saving}
      formError={failed ? t("Something went wrong. Please try again.") : undefined}
    >
      <chakra.fieldset border={0} p={0} m={0} minW={0}>
        <chakra.legend srOnly>{t("Drivetrain")}</chakra.legend>
        <Stack gap="16px">
          {DRIVETRAINS.map((d) => {
            const checked = choice === d.value;
            return (
              <chakra.label
                key={d.value}
                display="flex"
                alignItems="center"
                gap="16px"
                px="20px"
                py="16px"
                bg="surface.primary"
                borderRadius="16px"
                borderWidth="1px"
                borderColor={checked ? "border.primary" : "transparent"}
                cursor="pointer"
                transition="border-color .2s"
                css={{ "&:has(input:focus-visible)": { outline: "2px solid", outlineColor: "var(--chakra-colors-fg-primary)", outlineOffset: "2px" } }}
              >
                <chakra.input type="radio" name="drivetrain" value={d.value} checked={checked} onChange={() => setChoice(d.value)} srOnly />
                <Stack gap="4px" flex="1" minW={0}>
                  <Text textStyle="prM.regular" fontSize="18px" color="fg.primary">
                    {t(d.label)}
                  </Text>
                  <Text textStyle="prM.regular" color="fg.secondary">
                    {t(d.hint)}
                  </Text>
                </Stack>
                <RadioMark checked={checked} />
              </chakra.label>
            );
          })}
        </Stack>
      </chakra.fieldset>
    </FormDialog>
  );
}

function RadioMark({ checked }: { checked: boolean }) {
  return (
    <Box
      as="span"
      w="24px"
      h="24px"
      flexShrink={0}
      borderRadius="full"
      borderWidth="1.5px"
      borderColor={checked ? "fg.primary" : "border.primary"}
      display="flex"
      alignItems="center"
      justifyContent="center"
      aria-hidden="true"
    >
      {checked && <Box w="12px" h="12px" borderRadius="full" bg="fg.primary" />}
    </Box>
  );
}
