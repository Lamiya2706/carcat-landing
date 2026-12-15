import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import bir from "../../assets/bir.png";
import pashaBank from "../../assets/pasha-bank.png";
import pashaHayat from "../../assets/pasha-heyat.png";
import pashaHolding from "../../assets/pasha-holding.png";
import pashaSigorta from "../../assets/pasha-sigorta.png";
import { useT } from "../i18n/LocaleContext";

/** Logo heights from Figma (Log in › sponsors); widths follow each image's own ratio. */
const SPONSORS = [
  { name: "PASHA Holding", logo: pashaHolding, h: 50 },
  { name: "Bir", logo: bir, h: 42 },
  { name: "PASHA Bank", logo: pashaBank, h: 42 },
  { name: "PASHA Sığorta", logo: pashaSigorta, h: 42 },
  { name: "PASHA Həyat", logo: pashaHayat, h: 50 },
];

const Rule = () => <Box flex="1" h="1px" bg="#E4E4E4" />;

/** "Our sponsors" under the sign-in card (Figma: Log in › sponsors, 800px wide, 72px logo row). */
export function Sponsors() {
  const t = useT();
  return (
    <Box as="section" aria-labelledby="ccb-sponsors" w="full" maxW="800px">
      <Flex align="center" gap="10px" h="28px">
        <Rule />
        <Text id="ccb-sponsors" textStyle="prS.regular" color="fg.secondary" whiteSpace="nowrap">
          {t("Our sponsors")}
        </Text>
        <Rule />
      </Flex>
      <Grid as="ul" listStyleType="none" m={0} p={0} mt="8px" gap="8px" templateColumns={{ base: "repeat(3, 1fr)", sm: "repeat(5, 1fr)" }}>
        {SPONSORS.map((s) => (
          <Flex as="li" key={s.name} h={{ base: "48px", sm: "56px" }} align="center" justify="center">
            {/* some logos have a white box: multiply drops it on the grey page */}
            <Image src={s.logo} alt={s.name} h={{ base: `${Math.round(s.h * 0.75)}px`, sm: `${s.h}px` }} w="auto" maxW="full" objectFit="contain" mixBlendMode="multiply" loading="lazy" />
          </Flex>
        ))}
      </Grid>
    </Box>
  );
}
