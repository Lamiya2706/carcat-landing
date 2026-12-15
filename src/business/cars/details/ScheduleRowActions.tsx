import { IconButton } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { EyeOffIcon, PencilIcon, PlusIcon } from "../../components/icons";
import { useT } from "../../i18n/LocaleContext";

export type RowAction = "add" | "edit" | "hide" | "show";

type Props = { partLabel: string; scheduled: boolean; editable: boolean; onAction: (action: RowAction) => void };

function Action({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <IconButton aria-label={label} title={label} variant="ghost" size="sm" borderRadius="full" color="fg.secondary" _hover={{ bg: "surface.field", color: "fg.primary" }} onClick={onClick}>
      {children}
    </IconButton>
  );
}

/** Row buttons: hide (eye), and edit (pencil) or "+" (add a schedule) when the backend lets the item be changed. */
export function ScheduleRowActions({ partLabel, scheduled, editable, onAction }: Props) {
  const t = useT();
  return (
    <>
      <Action label={`${t("Hide")}: ${partLabel}`} onClick={() => onAction("hide")}>
        <EyeOffIcon size={22} />
      </Action>
      {editable &&
        (scheduled ? (
          <Action label={`${t("Edit details")}: ${partLabel}`} onClick={() => onAction("edit")}>
            <PencilIcon size={22} />
          </Action>
        ) : (
          <Action label={`${t("Add schedule")}: ${partLabel}`} onClick={() => onAction("add")}>
            <PlusIcon size={22} />
          </Action>
        ))}
    </>
  );
}
