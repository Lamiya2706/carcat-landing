import { Box, chakra, Flex, Grid, Image, Stack, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { ServicesIcon } from "../components/icons";
import { useLocaleContext } from "../i18n/LocaleContext";
import { formatDate, formatMileage } from "../cars/format";
import { formatManat, visitTotal } from "./totals";
import type { ServiceVisit } from "./types";

/** Service center logo, name and an optional end slot (price, radio). */
export function VisitTitle({ visit: v, end }: { visit: ServiceVisit; end?: ReactNode }) {
  return (
    <Flex align="center" gap="12px">
      <Flex w="44px" h="44px" flexShrink={0} borderRadius="8px" bg="surface.secondary" align="center" justify="center" overflow="hidden">
        {v.center.logoUrl ? <Image src={v.center.logoUrl} alt="" w="40px" h="auto" objectFit="contain" /> : <ServicesIcon size={22} />}
      </Flex>
      <Text flex="1" minW={0} textStyle="prM.semibold" color="fg.primary" truncate>
        {v.center.name}
      </Text>
      {end}
    </Flex>
  );
}

/** Date, time and mileage of a visit. */
export function VisitFacts({ visit: v }: { visit: ServiceVisit }) {
  const { t, lang } = useLocaleContext();
  return (
    <Grid as="dl" templateColumns="repeat(3, minmax(0, 1fr))" gap="12px">
      {[
        { label: t("Date"), value: formatDate(v.date, lang) },
        { label: t("Time"), value: v.time },
        { label: t("Mileage"), value: formatMileage(v.mileageKm, lang) },
      ].map((fact) => (
        <Stack key={fact.label} gap="2px" minW={0}>
          <Text as="dt" textStyle="caption.regular" color="fg.secondary">
            {fact.label}
          </Text>
          <Text as="dd" textStyle="prS.medium" color="fg.primary" truncate>
            {fact.value}
          </Text>
        </Stack>
      ))}
    </Grid>
  );
}

function Radio({ checked }: { checked: boolean }) {
  return (
    <Flex
      as="span"
      aria-hidden="true"
      w="20px"
      h="20px"
      flexShrink={0}
      borderRadius="full"
      borderWidth="1.5px"
      borderColor={checked ? "fg.primary" : "fg.placeholder"}
      align="center"
      justify="center"
      transition="border-color .2s"
    >
      <Box w="10px" h="10px" borderRadius="full" bg="fg.primary" transform={checked ? "scale(1)" : "scale(0)"} transition="transform .2s cubic-bezier(.2,.8,.2,1)" />
    </Flex>
  );
}

type Props = { visit: ServiceVisit; selected: boolean; onSelect: () => void; children?: ReactNode };

/**
 * One visit in the list (Figma: Digital history card): center, price and date line, with a radio; the chosen one
 * has a grey border. `children` (the invoice) shows under it on narrow screens, where there is no side panel.
 */
export function ServiceVisitCard({ visit: v, selected, onSelect, children }: Props) {
  const { lang } = useLocaleContext();
  return (
    <Box
      as="article"
      aria-label={`${v.center.name}, ${formatDate(v.date, lang)}`}
      bg="surface.primary"
      borderRadius="card"
      borderWidth="1.5px"
      borderColor={selected ? "border.primary" : "transparent"}
      transition="border-color .25s"
      _hover={selected ? undefined : { borderColor: "border.secondary" }}
    >
      <chakra.button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        display="block"
        w="full"
        textAlign="start"
        p="20px"
        borderRadius="card"
        cursor="pointer"
        _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
      >
        <Stack gap="16px">
          <VisitTitle
            visit={v}
            end={
              <>
                <Box px="12px" py="4px" borderRadius="full" bg="surface.secondary" flexShrink={0}>
                  <Text textStyle="prM.semibold" color="fg.primary" whiteSpace="nowrap">
                    {formatManat(visitTotal(v))}
                  </Text>
                </Box>
                <Radio checked={selected} />
              </>
            }
          />
          <VisitFacts visit={v} />
        </Stack>
      </chakra.button>
      {children && (
        <Box px="20px" pb="20px" animation="fade-in 0.3s ease-out">
          {children}
        </Box>
      )}
    </Box>
  );
}
