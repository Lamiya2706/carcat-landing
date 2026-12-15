import { useDeleteVehicle, useUpdateMileage, useUpdateVehicle, useVehicle } from "../queries";

type Status = "loading" | "ready" | "notFound" | "error";

/** One car and the requests the Vehicle details page makes about the car itself (React Query). Its schedule lives in CarScheduleSection. */
export function useVehicleDetails(id: string | null) {
  const vehicle = useVehicle(id);
  const key = id ?? "";

  let status: Status = "ready";
  if (!id || vehicle.data === null) status = "notFound";
  else if (vehicle.isError) status = "error";
  else if (vehicle.isPending) status = "loading";

  return {
    status,
    vehicle: vehicle.data ?? null,
    reload: () => vehicle.refetch(),
    updateVehicle: useUpdateVehicle(key),
    updateMileage: useUpdateMileage(key),
    deleteVehicle: useDeleteVehicle(key),
  };
}
