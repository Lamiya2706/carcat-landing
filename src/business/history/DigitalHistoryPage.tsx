import { Flex, Spinner, Stack, Text, useBreakpointValue } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { CarPickerPage } from "../cars/picker/CarPickerPage";
import type { Vehicle } from "../cars/types";
import { SecondaryButton } from "../components/SecondaryButton";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { splitIntoColumns } from "./columns";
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
  /** One visit open at a time; undefined until the person opens or closes one. */
  const [openId, setOpenId] = useState<string | null | undefined>(undefined);
  const [sharing, setSharing] = useState(false);
  const items = visits.data ?? [];
  const summary = historySummary(items);

  // the newest visit starts open; opening another one closes it
  const newestId = items[0]?.id ?? null;
  const initiallyOpen = useMemo(() => new Set(newestId ? [newestId] : []), [newestId]);
  const currentId = openId === undefined ? newestId : openId;
  const toggle = (id: string) => setOpenId(currentId === id ? null : id);

  // two columns on wide screens, one below that
  const columnCount = useBreakpointValue({ base: 1, lg: 2 }) ?? 1;
  const columns = useMemo(() => splitIntoColumns(items, columnCount, initiallyOpen), [items, columnCount, initiallyOpen]);
  const card = (v: (typeof items)[number]) => <ServiceVisitCard key={v.id} visit={v} open={currentId === v.id} onToggle={() => toggle(v.id)} />;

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
