import { IconButton, Menu, Portal } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { EyeOffIcon, MoreVerticalIcon, PencilIcon, PlusIcon, TrashIcon } from "../../components/icons";
import { useT } from "../../i18n/LocaleContext";

export type RowAction = "add" | "edit" | "hide" | "show" | "delete";

type Props = { partLabel: string; scheduled: boolean; onAction: (action: RowAction) => void };

/** "+" for an item with no schedule; otherwise the ⋮ menu with Edit details, Hide and Delete schedule. */
export function ScheduleRowActions({ partLabel, scheduled, onAction }: Props) {
  const t = useT();
  if (!scheduled) {
    return (
      <IconButton aria-label={`${t("Add schedule")}: ${partLabel}`} variant="ghost" size="sm" borderRadius="full" color="fg.primary" onClick={() => onAction("add")}>
        <PlusIcon size={24} />
      </IconButton>
    );
  }
  return (
    <Menu.Root positioning={{ placement: "bottom-end", gutter: 4 }} onSelect={(e) => onAction(e.value as RowAction)}>
      <Menu.Trigger asChild>
        <IconButton aria-label={`${t("More actions")}: ${partLabel}`} variant="ghost" size="sm" borderRadius="full" color="fg.primary">
          <MoreVerticalIcon size={24} />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="200px" p="8px" bg="surface.primary" borderRadius="16px" borderWidth="1px" borderColor="border.primary" boxShadow="0 16px 32px -12px rgba(18,18,18,.16)">
            <Item value="edit" icon={<PencilIcon size={22} />} label={t("Edit details")} />
            <Item value="hide" icon={<EyeOffIcon size={22} />} label={t("Hide")} />
            <Item value="delete" icon={<TrashIcon size={22} />} label={t("Delete schedule")} danger />
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

function Item({ value, icon, label, danger }: { value: RowAction; icon: ReactNode; label: string; danger?: boolean }) {
  return (
    <Menu.Item value={value} h="44px" px="12px" gap="10px" borderRadius="10px" textStyle="prM.regular" color={danger ? "fg.error" : "fg.primary"} cursor="pointer" _highlighted={{ bg: "surface.secondary" }}>
      {icon}
      {label}
    </Menu.Item>
  );
}
