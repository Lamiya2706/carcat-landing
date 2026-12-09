import { chakra, Flex, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState, type ReactNode } from "react";
import { PrimaryButton } from "../components/PrimaryButton";
import { toaster } from "../components/toaster";
import { useLocaleContext } from "../i18n/LocaleContext";
import type { Lang } from "../i18n/useLocale";
import { FlagAz, FlagGb, FlagRu } from "./flags";
import { Panel } from "./Panel";

type Option = { value: Lang | "ru"; label: string; flag: ReactNode; available: boolean };

/** Names are written in their own language, as in Figma. Russian is listed but not translated yet. */
const OPTIONS: Option[] = [
  { value: "az", label: "Azərbaycan", flag: <FlagAz />, available: true },
  { value: "en", label: "English", flag: <FlagGb />, available: true },
  { value: "ru", label: "Русский", flag: <FlagRu />, available: false },
];

/** Settings › Language: pick a language, then Apply (Figma: Language). */
export function LanguagePanel() {
  const { lang, setLang, t } = useLocaleContext();
  const [choice, setChoice] = useState<Lang>(lang);
  // the saved language is read after the first render
  useEffect(() => setChoice(lang), [lang]);

  const apply = () => {
    setLang(choice);
    toaster.create({ title: choice === "az" ? "Dil dəyişdirildi." : "Language changed.", type: "success" });
  };

  return (
    <Panel title={t("Language")} labelledBy="language-title">
      <Stack role="radiogroup" aria-labelledby="language-title" gap="8px">
        {OPTIONS.map((o) => {
          const checked = o.value === choice;
          return (
            <chakra.button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-disabled={!o.available || undefined}
              onClick={() => o.available && setChoice(o.value as Lang)}
              display="flex"
              alignItems="center"
              gap="12px"
              h="48px"
              px="16px"
              borderRadius="12px"
              borderWidth="1px"
              borderColor={checked ? "fg.secondary" : "border.secondary"}
              bg="surface.primary"
              cursor={o.available ? "pointer" : "not-allowed"}
              textAlign="start"
              _hover={o.available ? { borderColor: checked ? "fg.secondary" : "border.primary" } : undefined}
              _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
            >
              {o.flag}
              <Text flex="1" textStyle="prS.medium" color={o.available ? "fg.primary" : "fg.placeholder"}>
                {o.label}
              </Text>
              {!o.available && (
                <Text textStyle="caption.regular" color="fg.secondary">
                  {t("Coming soon")}
                </Text>
              )}
              <Flex w="20px" h="20px" borderRadius="full" borderWidth="1.5px" borderColor={checked ? "fg.primary" : "border.primary"} align="center" justify="center" flexShrink={0}>
                {checked && <Flex w="10px" h="10px" borderRadius="full" bg="fg.primary" />}
              </Flex>
            </chakra.button>
          );
        })}
      </Stack>
      <Flex justify="flex-end">
        <PrimaryButton px="20px" h="44px" disabled={choice === lang} onClick={apply}>
          {t("Apply")}
        </PrimaryButton>
      </Flex>
    </Panel>
  );
}
