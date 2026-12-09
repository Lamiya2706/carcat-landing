import { Box, Flex, Spinner, Stack, Text, useBreakpointValue } from "@chakra-ui/react";
import { useState } from "react";
import { CarPickerPage } from "../cars/picker/CarPickerPage";
import type { Vehicle } from "../cars/types";
import { SecondaryButton } from "../components/SecondaryButton";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { historyColumns } from "./columns";
import { useFlipAnimation } from "../shared/useFlipAnimation";
import { HistoryOverview } from "./HistoryOverview";
import { NoServiceHistory } from "./NoServiceHistory";
import { useServiceVisits } from "./queries";
import { ServiceVisitCard } from "./ServiceVisitCard";
import { ShareHistoryDialog } from "./ShareHistoryDialog";
import { historySummary } from "./totals";

/** Overview, visits and sharing for one car. Remounted when the car changes. */
function CarHistory({ vehicle }: { vehicle: Vehicle }) {
  const t = useT();
  const visits = useServiceVisits(vehicle.id);
  /** The visit shown on the left (undefined: the newest) and whether it is open. */
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [expanded, setExpanded] = useState(true);
  const [sharing, setSharing] = useState(false);
  const items = visits.data ?? [];
  const summary = historySummary(items);

  // the newest visit starts open; opening another one closes it and, on wide screens, swaps it to the left
  const currentId = selectedId ?? items[0]?.id ?? null;
  const toggle = (id: string) => {
    if (id === currentId) setExpanded((open) => !open);
    else {
      setSelectedId(id);
      setExpanded(true);
    }
  };

  const columnCount = useBreakpointValue({ base: 1, lg: 2 }) ?? 1;
  const columns = historyColumns(items, currentId, columnCount);
  const flip = useFlipAnimation();
  const card = (v: (typeof items)[number]) => (
    <Box key={v.id} ref={flip(v.id)}>
      <ServiceVisitCard visit={v} open={expanded && currentId === v.id} onToggle={() => toggle(v.id)} />
    </Box>
  );

  return (
    <>
      <HistoryOverview services={summary.services} totalCost={summary.totalCost} canShare={items.length > 0} onShare={() => setSharing(true)} />

      {visits.isPending && (
        <Flex justify="center" py="64px">
          <Spinner size="lg" color="fg.secondary" aria-label={t("Loading the service history")} />
        </Flex>
      )}
      {visits.isError && (
        <Stack align="center" gap="12px" py="64px" role="alert" textAlign="center">
          <Text textStyle="prM.regular" color="fg.secondary">
            {t("We couldn't load the service history.")}
          </Text>
          <SecondaryButton onClick={() => visits.refetch()}>{t("Try again")}</SecondaryButton>
        </Stack>
      )}
      {visits.isSuccess && items.length === 0 && (
        <NoServiceHistory onBook={() => toaster.create({ title: t("Book service"), description: t("This screen is coming next."), type: "info" })} />
      )}
      {items.length > 0 && (
        <Stack as="section" aria-labelledby="visits-title" gap="16px">
          <Text as="h2" id="visits-title" textStyle="prM.medium" color="fg.secondary">
            {t("Service history")}
          </Text>
          <Flex gap="16px" align="flex-start">
            {columns.map((column, i) => (
              <Stack key={i} gap="16px" flex="1" minW={0}>
                {column.map(card)}
              </Stack>
            ))}
          </Flex>
        </Stack>
      )}

      {sharing && <ShareHistoryDialog vehicle={vehicle} onClose={() => setSharing(false)} />}
    </>
  );
}

/** /business/history/: pick a car, see every completed service and share the history as a QR code (Figma: Digital history). */
export function DigitalHistoryPage() {
  const t = useT();
  return (
    <CarPickerPage current="history" title={t("Digital history")}>
      {(vehicle) => <CarHistory vehicle={vehicle} />}
    </CarPickerPage>
  );
}
