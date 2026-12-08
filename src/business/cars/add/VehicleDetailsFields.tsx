import { Grid, Heading, Stack } from "@chakra-ui/react";
import { SelectField } from "../../components/SelectField";
import { TextField } from "../../components/TextField";
import { useT } from "../../i18n/LocaleContext";
import { bodyOptions, colorOptions, fuelOptions, modelYears, toOptions } from "../options";
import type { FuelType } from "../types";
import { fieldId, type AddVehicleForm } from "./useAddVehicleForm";
import { digitsOnly, needsEngineSize, normalizePlate, normalizeVin } from "./validation";

const YEARS = toOptions(modelYears());

/** "Vehicle details": 3 + 3 + 4 fields as in Figma; one column on phones. */
export function VehicleDetailsFields({ form }: { form: AddVehicleForm }) {
  const t = useT();
  const { values, set, errors } = form;
  const err = (name: keyof typeof errors) => (errors[name] ? t(errors[name]!) : undefined);
  const vinExample = values.vinType === "standard" ? "1HGCM82633A004352" : "V46W-0102345";

  return (
    <Stack gap="16px">
      <Heading as="h2" fontSize="18px" lineHeight="24px" fontWeight="700" color="fg.primary">
        {t("Vehicle details")}
      </Heading>
      <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap="16px">
        <TextField
          id={fieldId("vin")}
          variant="white"
          label={t("VIN number")}
          placeholder={`${t("e.g.")} ${vinExample}`}
          autoComplete="off"
          spellCheck={false}
          value={values.vin}
          onChange={(v) => set("vin", normalizeVin(v))}
          error={err("vin")}
        />
        <SelectField
          id={fieldId("make")}
          label={t("Make")}
          searchable
          options={toOptions(form.makes)}
          value={values.make}
          onChange={(v) => set("make", v)}
          error={err("make")}
        />
        <SelectField
          id={fieldId("model")}
          label={t("Model")}
          searchable
          options={toOptions(form.models)}
          value={values.model}
          onChange={(v) => set("model", v)}
          disabled={!values.make}
          emptyText={form.modelsLoading ? t("Loading…") : t("Choose the make first")}
          error={err("model")}
        />
        <TextField
          id={fieldId("plate")}
          variant="white"
          label={t("Plate number")}
          placeholder="99-AA-999"
          autoComplete="off"
          value={values.plate}
          onChange={(v) => set("plate", normalizePlate(v))}
          error={err("plate")}
        />
        <SelectField
          id={fieldId("fuel")}
          label={t("Engine type")}
          options={fuelOptions(t)}
          value={values.fuel}
          onChange={(v) => set("fuel", v as FuelType)}
          error={err("fuel")}
        />
        <TextField
          id={fieldId("mileage")}
          variant="white"
          label={t("Mileage (km)")}
          inputMode="numeric"
          suffix="km"
          value={values.mileage}
          onChange={(v) => set("mileage", digitsOnly(v, 7))}
          error={err("mileage")}
        />
      </Grid>
      <Grid templateColumns={{ base: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap="16px">
        <TextField
          id={fieldId("engineCc")}
          variant="white"
          label={t("Engine size (cm³)")}
          inputMode="numeric"
          suffix="cm³"
          placeholder="1548"
          disabled={!needsEngineSize(values.fuel)}
          value={values.engineCc}
          onChange={(v) => set("engineCc", digitsOnly(v, 5))}
          error={err("engineCc")}
        />
        <SelectField id={fieldId("year")} label={t("Year")} options={YEARS} value={values.year} onChange={(v) => set("year", v)} error={err("year")} />
        <SelectField
          id={fieldId("color")}
          label={t("Color")}
          options={colorOptions(t)}
          value={values.color}
          onChange={(v) => set("color", v)}
          error={err("color")}
        />
        <SelectField
          id={fieldId("bodyType")}
          label={t("Body type")}
          options={bodyOptions(t)}
          value={values.bodyType}
          onChange={(v) => set("bodyType", v)}
          error={err("bodyType")}
        />
      </Grid>
    </Stack>
  );
}
