import { Box, Stack, Text } from "@chakra-ui/react";
import { useState, type FormEvent } from "react";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon } from "../../../components/icons";
import { TextField } from "../../../components/TextField";
import { useLocaleContext } from "../../../i18n/LocaleContext";
import { useAsyncAction } from "../../../shared/useAsyncAction";
import { formatMileage } from "../../format";
import { digitsOnly } from "../../form/validation";
import { MileageGauge } from "./MileageGauge";

type Props = { currentKm: number; onClose: () => void; onSave: (km: number) => Promise<void> };

const MAX_KM = 2_000_000;

/** "Edit mileage": a speedometer that follows the number typed, and Save mileage. */
export function EditMileageDialog({ currentKm, onClose, onSave }: Props) {
  const { t, lang } = useLocaleContext();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const action = useAsyncAction();
  const shown = value ? Number(value) : currentKm;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const km = Number(value);
    if (!value) return setError(t("This field is required."));
    if (km < currentKm) return setError(`${t("The mileage can't go down. It is now")} ${formatMileage(currentKm, lang)}.`);
    if (km > MAX_KM) return setError(t("That mileage looks too high."));
    await action.run(async () => {
      await onSave(km);
      onClose();
    });
  };

  return (
    <FormDialog
      open
      title={t("Edit mileage")}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Save mileage")}
      withCancel
      submitting={action.pending}
      formError={action.error && t(action.error)}
      dirty={value !== ""}
    >
      <Stack gap="24px">
        <Box position="relative">
          <MileageGauge km={shown} label={`${t("Mileage")}: ${formatMileage(shown, lang)}`} unitLabel={t("×1000 km")} />
          <Box position="absolute" left="50%" top="59%" transform="translate(-50%, -50%)" bg="surface.primary" borderRadius="12px" px="16px" py="6px" aria-hidden="true" whiteSpace="nowrap">
            <Text as="span" fontSize="24px" lineHeight="32px" fontWeight="700" color="fg.primary" fontVariantNumeric="tabular-nums">
              {shown.toLocaleString(lang === "az" ? "az-Latn-AZ" : "en-US")}
            </Text>
            <Text as="span" ml="6px" textStyle="prS.regular" color="fg.secondary">
              km
            </Text>
          </Box>
        </Box>
        <TextField
          variant="white"
          icon={<GaugeIcon size={24} />}
          label={t("Current mileage (km)")}
          inputMode="numeric"
          suffix="km"
          autoFocus
          value={value}
          onChange={(v) => {
            setValue(digitsOnly(v, 7));
            setError("");
          }}
          error={error}
        />
      </Stack>
    </FormDialog>
  );
}
