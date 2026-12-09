import { useT } from "../i18n/LocaleContext";
import { CarScheduleSection } from "../cars/details/CarScheduleSection";
import { CarPickerPage } from "../cars/picker/CarPickerPage";

/** /business/maintenance/: pick a car, then work on its service schedule (Figma: Maintenance). */
export function MaintenancePage() {
  const t = useT();
  return (
    <CarPickerPage current="maintenance" title={t("Maintenance")}>
      {(vehicle) => <CarScheduleSection vehicle={vehicle} title={t("Car schedule")} />}
    </CarPickerPage>
  );
}
