import { Box, Flex, Text } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { percentLeft, type ServiceProgress } from "../schedule/progress";

/** 12 dashes, as in Figma; the last filled one can be partly filled. */
const SEGMENTS = 12;

const TONE_COLOR = { success: "fg.success", warning: "fg.warning", error: "fg.error" } as const;

/** "Left: 75%  Used: 25%" over a dashed bar coloured green, orange or red (Figma: Service progress). */
export function ServiceProgressBar({ progress }: { progress: ServiceProgress }) {
  const t = useT();
  const left = percentLeft(progress.left);
  const color = TONE_COLOR[progress.tone];
  return (
    <Box w="196px" maxW="full">
      <Flex justify="space-between" textStyle="caption.regular" mb="6px">
        <Text as="span" color={color}>
          {t("Left")}: {left}%
        </Text>
        <Text as="span" color="fg.secondary">
          {t("Used")}: {100 - left}%
        </Text>
      </Flex>
      <Flex
        gap="5px"
        role="meter"
        aria-label={t("Service interval left")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={left}
        aria-valuetext={`${left}%`}
      >
        {Array.from({ length: SEGMENTS }, (_, i) => {
          const fill = Math.min(1, Math.max(0, progress.left * SEGMENTS - i));
          return (
            <Box key={i} data-track="" flex="1" h="5px" borderRadius="2px" bg="surface.secondary" transition="background-color 150ms" overflow="hidden">
              {fill > 0 && <Box h="full" w={`${fill * 100}%`} bg={color} borderRadius="2px" />}
            </Box>
          );
        })}
      </Flex>
    </Box>
  );
}
