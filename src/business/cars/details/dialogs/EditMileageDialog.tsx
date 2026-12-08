import { Box, Stack, Text } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useController, useForm } from "react-hook-form";
import { FormDialog } from "../../../components/FormDialog";
import { GaugeIcon } from "../../../components/icons";
import { TextField } from "../../../components/TextField";
import { useLocaleContext } from "../../../i18n/LocaleContext";
import { formatMileage } from "../../format";
import { digitsOnly } from "../../form/schema";
import { MileageGauge } from "./MileageGauge";
import { mileageSchema } from "./schemas";

type Props = { currentKm: number; onClose: () => void; onSave: (km: number) => Promise<unknown> };

/** "Edit mileage": a speedometer that follows the number typed, and Save mileage. */
export function EditMileageDialog({ currentKm, onClose, onSave }: Props) {
  const { t, lang } = useLocaleContext();
  const schema = useMemo(() => mileageSchema(currentKm), [currentKm]);
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { km: "" }, reValidateMode: "onChange" });
  const { field, fieldState } = useController({ control: form.control, name: "km" });
  const shown = field.value ? Number(field.value) : currentKm;

  const submit = form.handleSubmit(async (km) => {
    try {
      await onSave(km);
      onClose();
    } catch {
      form.setError("root", { message: "Something went wrong. Please try again." });
    }
  });

  const error = fieldState.error?.message;
  return (
    <FormDialog
      open
      title={t("Edit mileage")}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={t("Save mileage")}
      withCancel
      submitting={form.formState.isSubmitting}
      formError={form.formState.errors.root?.message && t(form.formState.errors.root.message)}
      dirty={form.formState.isDirty}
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
          ref={field.ref}
          variant="white"
          icon={<GaugeIcon size={24} />}
          label={t("Current mileage (km)")}
          inputMode="numeric"
          suffix="km"
          autoFocus
          value={field.value}
          onBlur={field.onBlur}
          onChange={(v) => field.onChange(digitsOnly(v, 7))}
          error={error && (error === "The mileage can't go down." ? `${t(error)} ${t("It is now")} ${formatMileage(currentKm, lang)}.` : t(error))}
        />
      </Stack>
    </FormDialog>
  );
}
