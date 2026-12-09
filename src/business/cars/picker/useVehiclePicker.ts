import { useState } from "react";
import { rememberVehicleInLocation, vehicleIdFromLocation } from "../../paths";
import { useVehicleList } from "../queries";

/** Every car fits in one request for now; page the carousel when garages grow past this. */
export const PICKER_PAGE_SIZE = 100;
const ALL_CARS = { search: "", page: 1, pageSize: PICKER_PAGE_SIZE };

type Status = "loading" | "ready" | "empty" | "error";

/**
 * The garage and the car chosen on Maintenance or Digital history. The choice starts from ?id=…
 * (falling back to the first car) and is written back to the address.
 */
export function useVehiclePicker() {
  const list = useVehicleList(ALL_CARS);
  const [chosenId, setChosenId] = useState<string | null>(vehicleIdFromLocation);
  const cars = list.data?.items ?? [];
  const selected = cars.find((c) => c.id === chosenId) ?? cars[0] ?? null;

  let status: Status = "ready";
  if (list.isPending) status = "loading";
  else if (list.isError) status = "error";
  else if (cars.length === 0) status = "empty";

  return {
    status,
    cars,
    selected,
    select: (id: string) => {
      setChosenId(id);
      rememberVehicleInLocation(id);
    },
    reload: () => list.refetch(),
  };
}
