import { Flex, IconButton, Text, VisuallyHidden } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "../components/icons";
import { useT } from "../i18n/LocaleContext";

const COPIED_MS = 1500;

/** VIN with a copy-to-clipboard button that briefly shows a tick. */
export function CopyVin({ vin, label, textStyle = "caption.regular" }: { vin: string; label?: string; textStyle?: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(vin);
      setCopied(true);
    } catch {
      /* clipboard blocked: nothing to show */
    }
  };

  return (
    <Flex align="center" gap="4px">
      <Text as="span" textStyle={textStyle} color="fg.primary" fontVariantNumeric="tabular-nums">
        {label && `${label} `}
        {vin}
      </Text>
      <IconButton
        aria-label={copied ? t("VIN copied") : t("Copy VIN")}
        variant="ghost"
        size="2xs"
        minW="20px"
        h="20px"
        color="fg.primary"
        onClick={copy}
      >
        {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      </IconButton>
      <VisuallyHidden aria-live="polite">{copied ? t("VIN copied") : ""}</VisuallyHidden>
    </Flex>
  );
}
