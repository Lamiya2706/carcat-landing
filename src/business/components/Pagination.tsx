import { chakra, Flex, IconButton } from "@chakra-ui/react";
import { useT } from "../i18n/LocaleContext";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

type Props = { page: number; pageCount: number; onChange: (page: number) => void };

/** Page numbers with previous/next arrows; the current page is a black circle. */
export function Pagination({ page, pageCount, onChange }: Props) {
  const t = useT();
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const arrow = { variant: "ghost" as const, size: "sm" as const, borderRadius: "full", color: "fg.primary", _disabled: { color: "border.primary", opacity: 1 } };
  return (
    <Flex as="nav" aria-label={t("Pagination")} align="center" gap="8px">
      <IconButton aria-label={t("Previous page")} disabled={page <= 1} onClick={() => onChange(page - 1)} {...arrow}>
        <ChevronLeftIcon size={20} />
      </IconButton>
      {pages.map((n) => {
        const on = n === page;
        return (
          <chakra.button
            key={n}
            type="button"
            aria-current={on ? "page" : undefined}
            aria-label={`${t("Page")} ${n}`}
            onClick={() => onChange(n)}
            w="40px"
            h="40px"
            borderRadius="full"
            textStyle="prM.semibold"
            cursor="pointer"
            bg={on ? "action.primary" : "transparent"}
            color={on ? "fg.inverse" : "fg.primary"}
            transition="background-color .2s"
            _hover={on ? undefined : { bg: "surface.secondary" }}
            _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
          >
            {n}
          </chakra.button>
        );
      })}
      <IconButton aria-label={t("Next page")} disabled={page >= pageCount} onClick={() => onChange(page + 1)} {...arrow}>
        <ChevronRightIcon size={20} />
      </IconButton>
    </Flex>
  );
}
