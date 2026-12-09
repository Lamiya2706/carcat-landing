import { Flex, Heading, Spinner, Stack, Text } from "@chakra-ui/react";
import { useEffect, type ReactNode } from "react";
import { AppShell } from "../../components/AppShell";
import { SecondaryButton } from "../../components/SecondaryButton";
import { useT } from "../../i18n/LocaleContext";
import { businessPath, type BusinessView } from "../../paths";
import { EmptyGarage } from "../EmptyGarage";
import type { Vehicle } from "../types";
import { useVehiclePicker } from "./useVehiclePicker";
import { VehicleCarousel } from "./VehicleCarousel";
import { VehicleMenu } from "./VehicleMenu";

type Props = {
  current: Extract<BusinessView, "maintenance" | "history">;
  /** Already translated. */
  title: string;
  /** What the page shows about the chosen car. Keyed by car, so per-car state starts fresh on a switch. */
  children: (vehicle: Vehicle) => ReactNode;
};

/** Layout shared by Maintenance and Digital history: title, car menu, car carousel, then the page's own content. */
export function CarPickerPage({ current, title, children }: Props) {
  const t = useT();
  const picker = useVehiclePicker();
  const { selected } = picker;

  useEffect(() => {
    document.title = `${title} — CarCat Business`;
  }, [title]);

  return (
    <AppShell current={current} trail={[t("Workspace"), title]}>
      <Stack gap="24px" flex="1">
        <Flex justify="space-between" align="center" gap="16px" wrap="wrap">
          <Heading as="h1" textStyle="h2" color="fg.primary">
            {title}
          </Heading>
          {selected && <VehicleMenu cars={picker.cars} selected={selected} onSelect={picker.select} />}
        </Flex>

        {picker.status === "loading" && (
          <Flex justify="center" py="80px">
            <Spinner size="lg" color="fg.secondary" aria-label={t("Loading your cars")} />
          </Flex>
        )}

        {picker.status === "error" && (
          <Stack align="center" gap="12px" py="80px" role="alert" textAlign="center">
            <Text textStyle="prM.regular" color="fg.secondary">
              {t("We couldn't load your cars.")}
            </Text>
            <SecondaryButton onClick={picker.reload}>{t("Try again")}</SecondaryButton>
          </Stack>
        )}

        {picker.status === "empty" && <EmptyGarage onAddCar={() => location.assign(businessPath("addCar"))} />}

        {picker.status === "ready" && selected && (
          <>
            <VehicleCarousel cars={picker.cars} selectedId={selected.id} onSelect={picker.select} />
            <Stack key={selected.id} gap="24px" flex="1">
              {children(selected)}
            </Stack>
          </>
        )}
      </Stack>
    </AppShell>
  );
}
