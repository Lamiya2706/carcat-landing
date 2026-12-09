import { chakra, Grid, Stack, Text } from "@chakra-ui/react";
import { QrCodeIcon } from "../components/icons";
import { useT } from "../i18n/LocaleContext";
import { formatManat } from "./totals";

type Props = { services: number; totalCost: number; onShare: () => void; canShare: boolean };

const card = {
  w: { base: "auto", sm: "200px" },
  minH: "96px",
  p: "20px",
  gap: "8px",
  borderRadius: "20px",
  bg: "surface.primary",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
} as const;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Stack {...card}>
      <Text textStyle="prS.medium" color="fg.secondary">
        {label}
      </Text>
      <Text textStyle="h6" color="fg.primary">
        {value}
      </Text>
    </Stack>
  );
}

/** "Services", "Total cost" and the Share QR code card (Figma: History overview and sharing). */
export function HistoryOverview({ services, totalCost, onShare, canShare }: Props) {
  const t = useT();
  return (
    <Grid gap="16px" templateColumns={{ base: "1fr 1fr", sm: "repeat(3, auto)" }} justifyContent="start">
      <Stat label={t("Services")} value={String(services)} />
      <Stat label={t("Total cost")} value={formatManat(totalCost)} />
      <chakra.button
        type="button"
        onClick={onShare}
        disabled={!canShare}
        display="flex"
        flexDirection="column"
        gridColumn={{ base: "span 2", sm: "auto" }}
        {...card}
        cursor="pointer"
        color="fg.primary"
        transition="background .2s, opacity .2s"
        _hover={{ bg: "surface.fieldHover" }}
        _disabled={{ opacity: 0.5, cursor: "not-allowed", _hover: { bg: "surface.primary" } }}
        _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
      >
        <QrCodeIcon size={20} />
        <Text as="span" textStyle="h6">
          {t("Share QR code")}
        </Text>
      </chakra.button>
    </Grid>
  );
}
