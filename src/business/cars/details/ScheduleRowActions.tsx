import { IconButton, Menu, Portal } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { EyeOffIcon, MoreVerticalIcon, PencilIcon, PlusIcon } from "../../components/icons";
import { useT } from "../../i18n/LocaleContext";

/** Figma: 48px round button on the grey surface. */
const roundButton = {
  variant: "ghost",
  w: "48px",
  h: "48px",
  minW: "48px",
  borderRadius: "full",
  bg: "surface.secondary",
  color: "fg.primary",
  _hover: { bg: "surface.fieldHover" },
} as const;

export type RowAction = "add" | "edit" | "hide" | "show";

type Props = { partLabel: string; scheduled: boolean; editable: boolean; onAction: (action: RowAction) => void };

/** "+" for an item with no schedule; otherwise the ⋮ menu with Edit details (when the backend allows it) and Hide. */
export function ScheduleRowActions({ partLabel, scheduled, editable, onAction }: Props) {
  const t = useT();
  if (!scheduled && editable) {
    return (
      <IconButton aria-label={`${t("Add schedule")}: ${partLabel}`} {...roundButton} onClick={() => onAction("add")}>
        <PlusIcon size={24} />
      </IconButton>
    );
  }
  return (
    <Menu.Root positioning={{ placement: "bottom-end", gutter: 4 }} onSelect={(e) => onAction(e.value as RowAction)}>
      <Menu.Trigger asChild>
        <IconButton aria-label={`${t("More actions")}: ${partLabel}`} {...roundButton}>
          <MoreVerticalIcon size={24} />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="200px" p="8px" bg="surface.primary" borderRadius="16px" borderWidth="1px" borderColor="border.primary" boxShadow="0 16px 32px -12px rgba(18,18,18,.16)">
            {editable && <Item value="edit" icon={<PencilIcon size={22} />} label={t("Edit details")} />}
            <Item value="hide" icon={<EyeOffIcon size={22} />} label={t("Hide")} />
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

function Item({ value, icon, label }: { value: RowAction; icon: ReactNode; label: string }) {
  return (
    <Menu.Item value={value} h="44px" px="12px" gap="10px" borderRadius="10px" textStyle="prM.regular" color="fg.primary" cursor="pointer" _highlighted={{ bg: "surface.secondary" }}>
      {icon}
      {label}
    </Menu.Item>
  );
}
