import { Box, Button, Flex, Spinner, Stack, Text } from "@chakra-ui/react";
import { useEffect } from "react";
import { AppShell } from "../components/AppShell";
import { PageHeading } from "../components/PageHeading";
import { Pagination } from "../components/Pagination";
import { PrimaryButton } from "../components/PrimaryButton";
import { SearchField } from "../components/SearchField";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { businessPath, vehicleDetailsPath } from "../paths";
import { takeFlash } from "../shared/flash";
import { EmptyGarage } from "./EmptyGarage";
import { PAGE_SIZE, useVehicles } from "./useVehicles";
import { VehicleTable } from "./VehicleTable";

/** My Cars: the company's fleet table, or the empty garage when there are no cars yet. */
export function MyCarsPage() {
  const t = useT();
  const cars = useVehicles();

  useEffect(() => {
    document.title = `${t("My Cars")} — CarCat Business`;
  }, [t]);

  // e.g. "The car was deleted." from the Vehicle details page
  useEffect(() => {
    const message = takeFlash();
    if (message) toaster.create({ title: message, type: "success" });
  }, []);

  const addVehicle = () => location.assign(businessPath("addCar"));

  const firstLoad = cars.garageSize === null;
  const emptyGarage = cars.garageSize === 0;

  return (
    <AppShell current="cars" trail={[t("Workspace"), t("My Cars")]}>
      <PageHeading
        title={cars.garageSize ? `${t("My Cars")} (${cars.garageSize})` : t("My Cars")}
        subtitle={t("One place for every vehicle you manage.")}
        action={<PrimaryButton minW="160px" onClick={addVehicle}>{t("Add vehicle")}</PrimaryButton>}
      />

      {firstLoad && cars.status !== "error" && (
        <Flex flex="1" align="center" justify="center" py="80px">
          <Spinner size="lg" color="fg.secondary" aria-label={t("Loading your cars")} />
        </Flex>
      )}

      {cars.status === "error" && (
        <Stack flex="1" align="center" justify="center" gap="12px" py="80px" role="alert">
          <Text textStyle="prM.regular" color="fg.secondary">
            {t("We couldn't load your cars.")}
          </Text>
          <Button variant="outline" borderRadius="full" onClick={cars.retry}>
            {t("Try again")}
          </Button>
        </Stack>
      )}

      {emptyGarage && <EmptyGarage onAddCar={addVehicle} />}

      {!firstLoad && !emptyGarage && cars.status !== "error" && (
        <Stack gap="24px" mt="24px">
          <SearchField
            value={cars.search}
            onChange={cars.setSearch}
            label={t("Search cars")}
            placeholder={t("Search by make, model or plate")}
          />
          <Box bg="surface.primary" borderRadius="card" p="16px">
            {cars.vehicles.length > 0 ? (
              <VehicleTable vehicles={cars.vehicles} busy={cars.pending} detailsHref={(v) => vehicleDetailsPath(v.id)} onMove={cars.sort ? undefined : cars.moveVehicle} sort={cars.sort} onSort={cars.cycleSort} />
            ) : (
              <Text textStyle="prM.regular" color="fg.secondary" textAlign="center" py="48px">
                {cars.pending ? t("Searching…") : t("No cars match your search.")}
              </Text>
            )}
            <Flex justify="space-between" align="center" gap="16px" wrap="wrap" pt="16px" px="8px">
              <Text textStyle="prS.regular" color="fg.secondary" aria-live="polite">
                {summary(t, cars.page, cars.total, cars.vehicles.length)}
              </Text>
              {cars.pageCount > 1 && <Pagination page={cars.page} pageCount={cars.pageCount} onChange={cars.setPage} />}
            </Flex>
          </Box>
        </Stack>
      )}
    </AppShell>
  );
}

/** "Showing 1–7 of 24 vehicles" */
function summary(t: (s: string) => string, page: number, total: number, shown: number) {
  if (total === 0) return t("No vehicles");
  const from = (page - 1) * PAGE_SIZE + 1;
  const to = from + shown - 1;
  return `${t("Showing")} ${from}–${to} ${t("of")} ${total} ${t("vehicles")}`;
}
