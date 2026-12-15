import { Box, Flex, Spinner, Stack, Text, useBreakpointValue } from "@chakra-ui/react";
import { useState } from "react";
import { CarPickerPage } from "../cars/picker/CarPickerPage";
import type { Vehicle } from "../cars/types";
import { SecondaryButton } from "../components/SecondaryButton";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { HistoryOverview } from "./HistoryOverview";
import { NoServiceHistory } from "./NoServiceHistory";
import { useServiceVisits } from "./queries";
import { ServiceVisitCard, VisitFacts, VisitTitle } from "./ServiceVisitCard";
import { ShareHistoryDialog } from "./ShareHistoryDialog";
import { historySummary } from "./totals";
import type { ServiceVisit } from "./types";
import { VisitInvoice } from "./VisitInvoice";

/** The fade at the bottom of the scrolling visit list, and a thin scrollbar (Figma: the bar between the columns). */
const listFade = {
  maskImage: "linear-gradient(to bottom, black calc(100% - 40px), transparent)",
  scrollbarWidth: "thin",
  scrollbarColor: "var(--chakra-colors-border-secondary) transparent",
} as const;

/** The chosen visit beside the list on wide screens: title, facts and the invoice; it fades in on each change. */
function VisitPanel({ visit }: { visit: ServiceVisit }) {
  const t = useT();
  return (
    <Box as="section" aria-label={t("Visit details")} flex="1" minW={0} position="sticky" top="24px" bg="surface.primary" borderRadius="card" p="24px">
      <Stack key={visit.id} gap="16px" animation="fade-in 0.3s ease-out">
        <VisitTitle visit={visit} />
        <VisitFacts visit={visit} />
        <VisitInvoice visit={visit} />
      </Stack>
    </Box>
  );
}

/** Overview, visits and sharing for one car. Remounted when the car changes. */
function CarHistory({ vehicle }: { vehicle: Vehicle }) {
  const t = useT();
  const visits = useServiceVisits(vehicle.id);
  /** The chosen visit; undefined: the newest. */
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [sharing, setSharing] = useState(false);
  const items = visits.data ?? [];
  const summary = historySummary(items);
  const selected = items.find((v) => v.id === selectedId) ?? items[0];
  // wide screens show the chosen visit's invoice in a panel beside the list; narrow ones under its card
  const sidePanel = useBreakpointValue({ base: false, lg: true }) ?? false;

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
            <Stack
              role="radiogroup"
              aria-labelledby="visits-title"
              gap="12px"
              flex="1"
              minW={0}
              {...(sidePanel && { maxH: "min(960px, calc(100vh - 160px))", overflowY: "auto", pr: "12px", pb: "24px", css: listFade })}
            >
              {items.map((v) => (
                <ServiceVisitCard key={v.id} visit={v} selected={v.id === selected?.id} onSelect={() => setSelectedId(v.id)}>
                  {!sidePanel && v.id === selected?.id && <VisitInvoice visit={v} />}
                </ServiceVisitCard>
              ))}
            </Stack>
            {sidePanel && selected && <VisitPanel visit={selected} />}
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
