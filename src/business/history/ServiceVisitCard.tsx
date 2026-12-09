import { Box, chakra, Collapsible, Flex, Grid, Image, Stack, Text } from "@chakra-ui/react";
import { Fragment, useId, type ReactNode } from "react";
import { ChevronDownIcon, ServicesIcon } from "../components/icons";
import { useLocaleContext } from "../i18n/LocaleContext";
import { formatDate, formatMileage } from "../cars/format";
import { formatManat, visitSubtotal, visitTotal } from "./totals";
import type { LineItem, ServiceVisit } from "./types";

type Props = { visit: ServiceVisit; open: boolean; onToggle: () => void };

const Divider = () => <Box h="1px" bg="border.secondary" />;

function Row({ label, value, labelColor = "fg.secondary" }: { label: ReactNode; value: string; labelColor?: string }) {
  return (
    <Flex justify="space-between" gap="12px">
      <Text textStyle="prS.regular" color={labelColor} minW={0}>
        {label}
      </Text>
      <Text textStyle="prS.medium" color="fg.primary" flexShrink={0}>
        {value}
      </Text>
    </Flex>
  );
}

function Section({ title, items }: { title: string; items: LineItem[] }) {
  return (
    <Stack gap="2px">
      <Text textStyle="prS.medium" color="fg.primary" pb="4px">
        {title}
      </Text>
      <Stack gap="8px">
        {items.map((item, i) => (
          <Row key={`${item.name}-${i}`} label={item.name} value={formatManat(item.price)} />
        ))}
      </Stack>
    </Stack>
  );
}

/** One visit (Figma: Digital history card): center, price and date line; opens to the full invoice. */
export function ServiceVisitCard({ visit: v, open, onToggle }: Props) {
  const { t, lang } = useLocaleContext();
  const contentId = useId();
  const subtotal = visitSubtotal(v);
  const total = visitTotal(v);

  const sections = [
    v.package && <Section title={t("Package")} items={[v.package]} />,
    v.services.length > 0 && <Section title={t("Individual services")} items={v.services} />,
    v.products.length > 0 && <Section title={t("Products")} items={v.products} />,
    v.inspection && (
      <Stack gap="8px">
        <Flex justify="space-between" gap="12px">
          <Text textStyle="prS.medium" color="fg.primary">
            {t("Inspection & repair")}
          </Text>
          <Text textStyle="prS.medium" color="fg.primary">
            {formatManat(v.inspection.price)}
          </Text>
        </Flex>
        {v.inspection.note && (
          <Box bg="surface.secondary" borderRadius="12px" px="16px" py="12px">
            <Text textStyle="prS.regular" color="fg.primary" whiteSpace="pre-line">
              {v.inspection.note}
            </Text>
          </Box>
        )}
      </Stack>
    ),
  ].filter(Boolean);

  return (
    <Box as="article" aria-label={`${v.center.name}, ${formatDate(v.date, lang)}`} bg="surface.primary" borderRadius="card" p="24px">
      <Collapsible.Root open={open} onOpenChange={onToggle}>
        <Stack gap="16px">
          <Flex align="center" gap="12px">
            <Flex w="44px" h="44px" flexShrink={0} borderRadius="8px" bg="surface.secondary" align="center" justify="center" overflow="hidden">
              {v.center.logoUrl ? <Image src={v.center.logoUrl} alt="" w="40px" h="auto" objectFit="contain" /> : <ServicesIcon size={22} />}
            </Flex>
            <Text flex="1" minW={0} textStyle="prM.semibold" color="fg.primary" truncate>
              {v.center.name}
            </Text>
            <Box px="12px" py="4px" borderRadius="full" bg="surface.secondary" flexShrink={0}>
              <Text textStyle="prM.semibold" color="fg.primary" whiteSpace="nowrap">
                {formatManat(total)}
              </Text>
            </Box>
            <Collapsible.Trigger asChild>
              <chakra.button
                type="button"
                aria-label={open ? t("Hide details") : t("Show details")}
                aria-controls={contentId}
                w="40px"
                h="40px"
                flexShrink={0}
                display="flex"
                alignItems="center"
                justifyContent="center"
                borderRadius="full"
                bg="surface.secondary"
                color="fg.primary"
                cursor="pointer"
                _hover={{ bg: "surface.fieldHover" }}
                _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
              >
                <Box as="span" display="flex" transition="transform .25s" transform={open ? "rotate(180deg)" : undefined}>
                  <ChevronDownIcon size={20} />
                </Box>
              </chakra.button>
            </Collapsible.Trigger>
          </Flex>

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
        </Stack>

        <Collapsible.Content id={contentId}>
          <Stack gap="16px" pt="16px">
            {sections.map((section, i) => (
              <Fragment key={i}>
                <Divider />
                {section}
              </Fragment>
            ))}
            <Stack bg="bg.page" borderRadius="16px" p="16px" gap={0}>
              <Flex justify="space-between" py="6px" gap="12px">
                <Text textStyle="prS.regular" color="fg.secondary">
                  {t("Subtotal:")}
                </Text>
                <Text textStyle="prS.semibold" color="fg.primary">
                  {formatManat(subtotal)}
                </Text>
              </Flex>
              {v.discount > 0 && (
                <Flex justify="space-between" py="6px" gap="12px">
                  <Text textStyle="prS.regular" color="fg.secondary">
                    {t("Discount:")}
                  </Text>
                  <Text textStyle="prS.semibold" color="fg.success">
                    {formatManat(-v.discount)}
                  </Text>
                </Flex>
              )}
              <Box h="1px" bg="border.primary" opacity={0.5} my="4px" />
              <Flex justify="space-between" align="center" py="6px" gap="12px">
                <Text textStyle="prM.semibold" color="fg.primary">
                  {t("Total:")}
                </Text>
                <Text textStyle="h6" color="fg.primary">
                  {formatManat(total)}
                </Text>
              </Flex>
            </Stack>
          </Stack>
        </Collapsible.Content>
      </Collapsible.Root>
    </Box>
  );
}
