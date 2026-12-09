import { Flex, Image, Text } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import type { ServiceBadge } from "../types";

const SHOWN = 2;

const circle = {
  w: "32px",
  h: "32px",
  borderRadius: "full",
  bg: "surface.primary",
  borderWidth: "0.5px",
  borderColor: "border.primary",
  align: "center",
  justify: "center",
  flexShrink: 0,
} as const;

/** Up to two overlapping badge circles and "+n" for the rest (Figma: Service Achievement Badge group). */
export function ServiceBadgeStack({ badges }: { badges: ServiceBadge[] }) {
  const t = useT();
  if (badges.length === 0) return null;
  const rest = badges.length - SHOWN;
  const label = `${t("Service achievement badges")}: ${badges.map((b) => b.name).join(", ")}`;
  return (
    <Flex role="img" aria-label={label} title={label}>
      {badges.slice(0, SHOWN).map((b, i) => (
        <Flex key={`${b.name}-${i}`} {...circle} ml={i ? "-8px" : 0}>
          <Image src={b.imageUrl} alt="" w="17px" h="24px" objectFit="contain" />
        </Flex>
      ))}
      {rest > 0 && (
        <Flex {...circle} ml="-8px">
          <Text textStyle="caption.semibold" color="fg.primary">
            +{rest}
          </Text>
        </Flex>
      )}
    </Flex>
  );
}
