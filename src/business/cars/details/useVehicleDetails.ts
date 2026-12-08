import { useDeleteVehicle, useSchedule, useScheduleActions, useUpdateMileage, useUpdateVehicle, useVehicle } from "../queries";

type Status = "loading" | "ready" | "notFound" | "error";

/** One car, its service schedule, and the requests the Vehicle details page can make (React Query). */
export function useVehicleDetails(id: string | null) {
  const vehicle = useVehicle(id);
  const schedule = useSchedule(id, Boolean(vehicle.data));
  const key = id ?? "";

  let status: Status = "ready";
  if (!id || vehicle.data === null) status = "notFound";
  else if (vehicle.isError || schedule.isError) status = "error";
  else if (vehicle.isPending || schedule.isPending) status = "loading";

  return {
    status,
    vehicle: vehicle.data ?? null,
    schedule: schedule.data ?? null,
    reload: () => {
      vehicle.refetch();
      schedule.refetch();
    },
    updateVehicle: useUpdateVehicle(key),
    updateMileage: useUpdateMileage(key),
    deleteVehicle: useDeleteVehicle(key),
    scheduleActions: useScheduleActions(key),
  };
}
