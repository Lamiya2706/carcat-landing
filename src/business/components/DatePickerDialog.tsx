import { Box, Dialog, Flex, IconButton, Portal, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useLocaleContext } from "../i18n/LocaleContext";
import { daysInMonth, monthNames, todayIso, type IsoDate } from "../shared/dates";
import { CloseIcon } from "./icons";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";
import { WheelColumn, type WheelOption } from "./WheelColumn";

type Props = {
  open: boolean;
  /** Starting date; today when empty. */
  value: IsoDate | "";
  fromYear: number;
  toYear: number;
  onCancel: () => void;
  onDone: (date: IsoDate) => void;
};

type Parts = { day: number; month: number; year: number };

const toParts = (iso: IsoDate): Parts => {
  const [year, month, day] = iso.split("-").map(Number);
  return { day, month, year };
};
const pad = (n: number) => String(n).padStart(2, "0");
const toIsoParts = ({ day, month, year }: Parts) => `${year}-${pad(month)}-${pad(day)}`;

/** "Select date": day, month and year wheels (Figma: Select date), then Cancel or Done. */
export function DatePickerDialog({ open, value, fromYear, toYear, onCancel, onDone }: Props) {
  const { t, lang } = useLocaleContext();
  const [draft, setDraft] = useState<Parts>(() => toParts(value || todayIso()));

  useEffect(() => {
    if (open) setDraft(toParts(value || todayIso()));
  }, [open, value]);


  const days: WheelOption[] = Array.from({ length: daysInMonth(draft.year, draft.month) }, (_, i) => ({ value: i + 1, label: String(i + 1) }));
  const months: WheelOption[] = monthNames(lang).map((label, i) => ({ value: i + 1, label }));
  const years: WheelOption[] = Array.from({ length: toYear - fromYear + 1 }, (_, i) => ({ value: fromYear + i, label: String(fromYear + i) }));

  /** Changing the month or year keeps the day inside the new month (31 → 30). */
  const update = (change: Partial<Parts>) =>
    setDraft((d) => {
      const next = { ...d, ...change };
      return { ...next, day: Math.min(next.day, daysInMonth(next.year, next.month)) };
    });

  return (
    <Dialog.Root open={open} onOpenChange={(e) => !e.open && onCancel()} placement="center" motionPreset="scale" lazyMount unmountOnExit>
      <Portal>
        <Dialog.Backdrop bg="rgba(18,18,18,.4)" />
        <Dialog.Positioner px="16px">
          <Dialog.Content w="full" maxW="480px" p={{ base: "24px", sm: "32px" }} bg="bg.page" borderRadius="card" boxShadow="none">
            <Stack gap="24px">
              <Flex justify="space-between" align="center">
                <Dialog.Title textStyle="h3" color="fg.primary">
                  {t("Select date")}
                </Dialog.Title>
                <IconButton aria-label={t("Close")} variant="ghost" size="sm" color="fg.primary" borderRadius="full" onClick={onCancel}>
                  <CloseIcon size={24} />
                </IconButton>
              </Flex>
              <Flex gap="8px">
                <WheelColumn label={t("Day")} options={days} value={draft.day} onChange={(day) => update({ day })} />
                <Box flex="1.6" minW={0} display="flex">
                  <WheelColumn label={t("Month")} options={months} value={draft.month} onChange={(month) => update({ month })} />
                </Box>
                <WheelColumn label={t("Year")} options={years} value={draft.year} onChange={(year) => update({ year })} />
              </Flex>
              <Flex gap="12px" wrap="wrap">
                <SecondaryButton flex="1 0 auto" h="56px" px="24px" onClick={onCancel}>
                  {t("Cancel")}
                </SecondaryButton>
                <PrimaryButton flex="1 0 auto" h="56px" px="24px" onClick={() => onDone(toIsoParts(draft))}>
                  {t("Done")}
                </PrimaryButton>
              </Flex>
            </Stack>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
