import { chakra, Flex } from "@chakra-ui/react";
import { useLocaleContext } from "../i18n/LocaleContext";
import type { Lang } from "../i18n/useLocale";

const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "En" },
  { code: "az", label: "Az" },
];

/** En / Az toggle, shared by the sign-in pages and the workspace header. */
export function LanguageSwitch({ onSurface = "page" }: { onSurface?: "page" | "card" }) {
  const { lang, setLang } = useLocaleContext();
  return (
    <Flex gap="6px" role="group" aria-label="Language">
      {LANGS.map(({ code, label }) => {
        const on = lang === code;
        return (
          <chakra.button
            key={code}
            type="button"
            aria-pressed={on}
            onClick={() => setLang(code)}
            w="34px"
            h="34px"
            borderRadius="full"
            textStyle="caption.semibold"
            cursor="pointer"
            bg={on ? "action.primary" : onSurface === "page" ? "surface.primary" : "surface.secondary"}
            color={on ? "fg.inverse" : "fg.primary"}
            transition="background-color .2s"
            _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
          >
            {label}
          </chakra.button>
        );
      })}
    </Flex>
  );
}
