import { Box, chakra, Flex, Popover, Portal, Stack, Text } from "@chakra-ui/react";
import { forwardRef, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useT } from "../i18n/LocaleContext";
import { FieldBody, FieldError, FieldIcon, FieldShell, FloatingLabel, type FieldVariant } from "./FieldShell";
import { CheckIcon, ChevronDownIcon, CloseIcon, NoResultsIcon, SearchIcon } from "./icons";

export type SelectOption = {
  value: string;
  label: string;
  /** Colour dot shown before the label (Figma: Colors list). */
  swatch?: string;
};

type Props = {
  /** id of the field button, e.g. to focus it after a failed submit. */
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Adds a search box at the top of the list (Figma: Make). */
  searchable?: boolean;
  variant?: FieldVariant;
  disabled?: boolean;
  error?: string;
  /** Shown in the list instead of options, e.g. while models load. */
  emptyText?: string;
  /** Icon at the start of the field (Figma: transmission type). */
  icon?: ReactNode;
  /** false inside a dialog: the list opens in place so the dialog keeps focus. */
  portalled?: boolean;
  /** Opens the list as soon as the field shows (in-place editing). */
  defaultOpen?: boolean;
  /** Called each time the list closes, whether or not an option was picked. */
  onClose?: () => void;
};

/**
 * Field that opens "Select an option" under itself (Figma: Make, Colors, No results found).
 * Keyboard: Enter/Space/↓ opens, ↑↓ Home End move, Enter picks, Esc closes; typing filters when searchable.
 */
export const SelectField = forwardRef<HTMLButtonElement, Props>(function SelectField(
  { id: fieldId, label, value, onChange, options, searchable, variant = "white", disabled, error, emptyText, icon, portalled = true, defaultOpen = false, onClose },
  ref,
) {
  const t = useT();
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const messageId = `${id}-message`;
  const [open, setOpen] = useState(defaultOpen);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open) onClose?.();
    wasOpen.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on open → closed
  }, [open]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  // start on the chosen option each time the list opens
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
  }, [open, options, value]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const pick = (option: SelectOption) => {
    onChange(option.value);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = shown.length - 1;
    const moves: Record<string, () => number> = {
      ArrowDown: () => Math.min(last, active + 1),
      ArrowUp: () => Math.max(0, active - 1),
      Home: () => 0,
      End: () => last,
    };
    if (moves[e.key] && last >= 0) {
      e.preventDefault();
      setActive(moves[e.key]());
    } else if (e.key === "Enter" && shown[active]) {
      e.preventDefault();
      pick(shown[active]);
    }
  };

  const optionId = (i: number) => `${id}-option-${i}`;
  const raised = Boolean(selected);

  return (
    <Flex direction="column" gap="6px">
      <Popover.Root
        open={open}
        onOpenChange={(e) => setOpen(e.open)}
        positioning={{ sameWidth: true, placement: "bottom-start", gutter: 8 }}
        initialFocusEl={() => (searchable ? searchRef.current : listRef.current)}
        lazyMount
        unmountOnExit
      >
        <Popover.Trigger asChild disabled={disabled}>
          <chakra.button
            ref={ref}
            id={fieldId}
            type="button"
            aria-haspopup="listbox"
            aria-labelledby={labelId}
            aria-describedby={error ? messageId : undefined}
            aria-invalid={error ? true : undefined}
            textAlign="left"
            w="full"
            disabled={disabled}
            _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px", borderRadius: "field" }}
          >
            <FieldShell variant={variant} focused={open} invalid={Boolean(error)} disabled={disabled} cursor={disabled ? "not-allowed" : "pointer"}>
              {icon && <FieldIcon>{icon}</FieldIcon>}
              <FieldBody raised={raised} label={<FloatingLabel id={labelId} raised={raised}>{label}</FloatingLabel>}>
                {selected && (
                  <Flex align="center" gap="8px" fontSize="16px" color="fg.primary" minW={0}>
                    {selected.swatch && <Swatch color={selected.swatch} />}
                    <Text as="span" truncate>
                      {selected.label}
                    </Text>
                  </Flex>
                )}
              </FieldBody>
              <Box color="fg.primary" transform={open ? "rotate(180deg)" : undefined} transition="transform .2s" flexShrink={0}>
                <ChevronDownIcon size={24} />
              </Box>
            </FieldShell>
          </chakra.button>
        </Popover.Trigger>
        <Portal disabled={!portalled}>
          <Popover.Positioner>
            <Popover.Content
              w="var(--reference-width)"
              minW="300px"
              p="20px"
              borderRadius="24px"
              bg="surface.primary"
              boxShadow="0 24px 48px -12px rgba(18,18,18,.18)"
              onKeyDown={onKeyDown}
            >
              <Stack gap="16px">
                <Flex align="center" justify="space-between">
                  <Text textStyle="prM.semibold" fontSize="18px" color="fg.primary">
                    {t("Select an option")}
                  </Text>
                  <Popover.CloseTrigger asChild>
                    <chakra.button type="button" aria-label={t("Close")} display="flex" color="fg.primary" cursor="pointer" borderRadius="8px">
                      <CloseIcon size={24} />
                    </chakra.button>
                  </Popover.CloseTrigger>
                </Flex>
                {searchable && (
                  <Flex as="label" align="center" gap="12px" h="56px" px="16px" bg="surface.field" borderRadius="field">
                    <SearchIcon size={20} />
                    <chakra.input
                      ref={searchRef}
                      type="search"
                      role="combobox"
                      aria-expanded
                      aria-controls={listId}
                      aria-activedescendant={shown[active] ? optionId(active) : undefined}
                      aria-label={t("Search")}
                      placeholder={t("Search")}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      flex="1"
                      minW={0}
                      border={0}
                      outline={0}
                      bg="transparent"
                      textStyle="prM.regular"
                      _placeholder={{ color: "fg.secondary" }}
                    />
                  </Flex>
                )}
                {shown.length === 0 ? (
                  <NoResults text={emptyText} searching={query !== ""} />
                ) : (
                  <Box
                    ref={listRef}
                    id={listId}
                    role="listbox"
                    aria-labelledby={labelId}
                    tabIndex={searchable ? -1 : 0}
                    aria-activedescendant={searchable ? undefined : optionId(active)}
                    maxH="292px"
                    overflowY="auto"
                    outline="none"
                    css={{ maskImage: shown.length > 6 ? "linear-gradient(to bottom, #000 80%, transparent)" : undefined }}
                  >
                    {shown.map((option, i) => {
                      const isSelected = option.value === value;
                      return (
                        <Flex
                          key={option.value}
                          id={optionId(i)}
                          data-index={i}
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => pick(option)}
                          onMouseMove={() => setActive(i)}
                          align="center"
                          justify="space-between"
                          gap="8px"
                          h="48px"
                          px="4px"
                          borderBottomWidth={i === shown.length - 1 ? 0 : "1px"}
                          borderColor="border.secondary"
                          bg={i === active ? "surface.secondary" : "transparent"}
                          borderRadius={i === active ? "8px" : 0}
                          cursor="pointer"
                          textStyle="prM.regular"
                          color="fg.primary"
                        >
                          <Flex align="center" gap="8px" minW={0}>
                            {option.swatch && <Swatch color={option.swatch} />}
                            <Text as="span" truncate>
                              {option.label}
                            </Text>
                          </Flex>
                          {isSelected && <CheckIcon size={20} />}
                        </Flex>
                      );
                    })}
                  </Box>
                )}
              </Stack>
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
      <FieldError id={messageId} message={error} />
    </Flex>
  );
});

function Swatch({ color }: { color: string }) {
  return <Box as="span" w="12px" h="12px" borderRadius="full" bg={color} borderWidth="1px" borderColor="rgba(18,18,18,.08)" flexShrink={0} />;
}

/** Figma "No results found": magnifier with a sad face. */
function NoResults({ text, searching }: { text?: string; searching: boolean }) {
  const t = useT();
  return (
    <Stack align="center" gap="4px" pt="40px" pb="40px" textAlign="center" role="status">
      <Box color="fg.primary" mb="12px">
        <NoResultsIcon size={40} />
      </Box>
      <Text textStyle="prM.semibold" color="fg.primary">
        {searching ? t("No results found") : (text ?? t("Nothing to choose yet"))}
      </Text>
      {searching && (
        <Text textStyle="prS.regular" color="fg.secondary">
          {t("Try a different search term")}
        </Text>
      )}
    </Stack>
  );
}
