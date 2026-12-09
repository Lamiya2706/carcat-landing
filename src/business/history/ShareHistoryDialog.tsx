import { Box, chakra, Dialog, Flex, Portal, Spinner, Stack, Switch, Text } from "@chakra-ui/react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { ShareIcon } from "../components/icons";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import type { Vehicle } from "../cars/types";
import { useShareLink } from "./queries";
import type { ShareFormat } from "./types";
import { formatClock, useCountdown } from "./useCountdown";

type Props = { vehicle: Vehicle; onClose: () => void };

const FORMATS: { value: ShareFormat; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "jpg", label: "JPG" },
];

/** Opens the system share sheet where there is one, otherwise copies the link. */
async function shareLink(url: string, title: string, t: (s: string) => string) {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, url });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toaster.create({ title: t("Link copied"), description: t("Paste it anywhere to share this car's service history."), type: "success" });
  } catch {
    toaster.create({ title: t("Couldn't copy the link."), type: "error" });
  }
}

/** "Share digital history" (Figma: QR dialog): a QR code that works for five minutes, prices on or off, PDF or JPG. */
export function ShareHistoryDialog({ vehicle, onClose }: Props) {
  const t = useT();
  const [showPrices, setShowPrices] = useState(false);
  const [format, setFormat] = useState<ShareFormat>("pdf");
  const link = useShareLink(vehicle.id, { showPrices, format });
  const seconds = useCountdown(link.data?.expiresAt);
  const expired = Boolean(link.data) && seconds === 0;

  // an expired code is replaced with a new one
  const { refetch } = link;
  useEffect(() => {
    if (expired) refetch();
  }, [expired, refetch]);

  return (
    <Dialog.Root open onOpenChange={(e) => !e.open && onClose()} placement="center" motionPreset="scale">
      <Portal>
        <Dialog.Backdrop bg="rgba(18,18,18,.4)" />
        <Dialog.Positioner px="16px">
          <Dialog.Content w="full" maxW="480px" p={{ base: "24px", sm: "32px" }} bg="bg.page" borderRadius="card" boxShadow="none">
            <Stack gap="20px">
              <Dialog.Title textStyle="h5" color="fg.primary" textAlign="center">
                {t("Share digital history")}
              </Dialog.Title>

              <Flex direction="column" align="center" gap="20px">
                <Flex w="224px" h="224px" bg="surface.primary" borderRadius="16px" align="center" justify="center" aria-busy={link.isFetching || undefined}>
                  {link.data && !link.isFetching ? (
                    <QRCodeSVG value={link.data.url} size={184} level="M" marginSize={0} title={t("QR code for this car's service history")} />
                  ) : link.isError ? (
                    <Text textStyle="prS.regular" color="fg.secondary" textAlign="center" px="16px" role="alert">
                      {t("We couldn't make a link.")}
                    </Text>
                  ) : (
                    <Spinner color="fg.secondary" aria-label={t("Making a link")} />
                  )}
                </Flex>
                <Text textStyle="prS.regular" color="fg.primary" aria-live="polite">
                  {link.data && !link.isFetching ? `${t("Link expires in")} ${formatClock(seconds)}` : " "}
                </Text>
              </Flex>

              <Switch.Root checked={showPrices} onCheckedChange={(e) => setShowPrices(e.checked)} display="flex" justifyContent="space-between" alignItems="center" w="full" gap="16px">
                <Switch.Label textStyle="prM.medium" color="fg.primary" m={0}>
                  {t("Show prices in PDF")}
                </Switch.Label>
                <Switch.HiddenInput />
                <Switch.Control w="44px" h="24px" p="2px" bg="border.primary" _checked={{ bg: "action.primary" }}>
                  <Switch.Thumb w="20px" h="20px" bg="surface.primary" />
                </Switch.Control>
              </Switch.Root>

              <Flex justify="space-between" align="center" gap="16px">
                <Text id="share-format" textStyle="prM.medium" color="fg.primary">
                  {t("File format")}
                </Text>
                <Flex role="radiogroup" aria-labelledby="share-format" bg="surface.primary" borderRadius="full" p="4px" gap="4px">
                  {FORMATS.map((f) => (
                    <chakra.button
                      key={f.value}
                      type="button"
                      role="radio"
                      aria-checked={format === f.value}
                      onClick={() => setFormat(f.value)}
                      px="20px"
                      py="4px"
                      borderRadius="full"
                      textStyle={format === f.value ? "prS.semibold" : "prS.regular"}
                      color={format === f.value ? "fg.primary" : "fg.secondary"}
                      bg={format === f.value ? "surface.secondary" : "transparent"}
                      cursor="pointer"
                      _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
                    >
                      {f.label}
                    </chakra.button>
                  ))}
                </Flex>
              </Flex>

              <Dialog.Description textStyle="prM.regular" color="fg.secondary" textAlign="center">
                {t("Anyone with this QR code can view this vehicle’s service history")}
              </Dialog.Description>

              <Flex gap="12px">
                <SecondaryButton flex="1" h="56px" onClick={onClose}>
                  {t("Close")}
                </SecondaryButton>
                <PrimaryButton
                  flex="1"
                  h="56px"
                  gap="8px"
                  disabled={!link.data || link.isFetching}
                  onClick={() => link.data && shareLink(link.data.url, `${vehicle.make} ${vehicle.model} — ${t("Digital history")}`, t)}
                >
                  <Box as="span" display="flex">
                    <ShareIcon size={20} />
                  </Box>
                  {t("Share")}
                </PrimaryButton>
              </Flex>
            </Stack>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
