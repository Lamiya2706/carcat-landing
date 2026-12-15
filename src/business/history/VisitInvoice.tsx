import { Box, Flex, Stack, Text } from "@chakra-ui/react";
import { Fragment, type ReactNode } from "react";
import { useT } from "../i18n/LocaleContext";
import { formatManat, visitSubtotal, visitTotal } from "./totals";
import type { LineItem, ServiceVisit } from "./types";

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

/** The invoice of one visit: package, services, products, inspection and the totals (Figma: Digital history, right panel). */
export function VisitInvoice({ visit: v }: { visit: ServiceVisit }) {
  const t = useT();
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
    <Stack gap="16px">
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
  );
}
