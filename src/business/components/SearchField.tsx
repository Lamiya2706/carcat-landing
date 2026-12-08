import { chakra, Flex } from "@chakra-ui/react";
import { SearchIcon } from "./icons";

type Props = { value: string; onChange: (value: string) => void; placeholder: string; label: string };

/** White search input with a leading icon (Figma: Input, white variant, 450×56). */
export function SearchField({ value, onChange, placeholder, label }: Props) {
  return (
    <Flex
      as="label"
      align="center"
      gap="12px"
      w="full"
      maxW="450px"
      h="56px"
      px="16px"
      bg="surface.primary"
      borderRadius="field"
      borderWidth="1px"
      borderColor="transparent"
      transition="border-color .2s"
      cursor="text"
      _focusWithin={{ borderColor: "border.focus" }}
    >
      <SearchIcon size={20} />
      <chakra.input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        flex="1"
        minW={0}
        border={0}
        outline={0}
        bg="transparent"
        textStyle="prM.regular"
        color="fg.primary"
        _placeholder={{ color: "fg.secondary" }}
      />
    </Flex>
  );
}
