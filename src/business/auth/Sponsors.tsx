import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import bir from "../../assets/bir.png";
import pashaBank from "../../assets/pasha-bank.png";
import pashaHayat from "../../assets/pasha-heyat.png";
import pashaHolding from "../../assets/pasha-holding.png";
import pashaSigorta from "../../assets/pasha-sigorta.png";
import { useT } from "../i18n/LocaleContext";

const SPONSORS = [
  { name: "PASHA Holding", logo: pashaHolding },
  { name: "Bir", logo: bir },
  { name: "PASHA Bank", logo: pashaBank },
  { name: "PASHA Sığorta", logo: pashaSigorta },
  { name: "PASHA Həyat", logo: pashaHayat },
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
      <Grid as="ul" listStyleType="none" m={0} p={0} mt="12px" gap="8px" templateColumns={{ base: "repeat(3, 1fr)", sm: "repeat(5, 1fr)" }}>
        {SPONSORS.map((s) => (
          <Flex as="li" key={s.name} h={{ base: "56px", sm: "72px" }} align="center" justify="center">
            {/* some logos have a white box: multiply drops it on the grey page */}
            <Image src={s.logo} alt={s.name} maxH={{ base: "32px", sm: "40px" }} maxW="120px" objectFit="contain" mixBlendMode="multiply" loading="lazy" />
          </Flex>
        ))}
      </Grid>
    </Box>
  );
}
