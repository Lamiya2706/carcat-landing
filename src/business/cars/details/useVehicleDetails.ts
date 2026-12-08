import { useCallback, useEffect, useState } from "react";
import type { Drivetrain, NewSchedule, ScheduleChanges, SchedulePart, VehicleSchedule } from "../schedule/types";
import type { NewVehicle, Vehicle } from "../types";
import { scheduleService, vehicleService } from "../vehicleService";

type Status = "loading" | "ready" | "notFound" | "error";

/**
 * One car and its service schedule, and every change the Vehicle details page can make.
 * Each action resolves once the backend has answered and the page shows the new state.
 */
export function useVehicleDetails(id: string | null) {
  const [status, setStatus] = useState<Status>("loading");
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [schedule, setSchedule] = useState<VehicleSchedule | null>(null);

  const load = useCallback(async () => {
    if (!id) return setStatus("notFound");
    setStatus("loading");
    try {
      const found = await vehicleService.getVehicle(id);
      if (!found) return setStatus("notFound");
      setVehicle(found);
      setSchedule(await scheduleService.getSchedule(id));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const vehicleId = id ?? "";
  const applySchedule = async (request: Promise<VehicleSchedule>) => setSchedule(await request);

  return {
    status,
    vehicle,
    schedule,
    reload: load,

    async updateVehicle(changes: NewVehicle) {
      const result = await vehicleService.updateVehicle(vehicleId, changes);
      if (result.ok) setVehicle(result.vehicle);
      return result;
    },
    async updateMileage(km: number) {
      setVehicle(await vehicleService.updateMileage(vehicleId, km));
    },
    deleteVehicle: () => vehicleService.deleteVehicle(vehicleId),

    setDrivetrain: (drivetrain: Drivetrain) => applySchedule(scheduleService.setDrivetrain(vehicleId, drivetrain)),
    addSchedule: (part: SchedulePart, input: NewSchedule) => applySchedule(scheduleService.addSchedule(vehicleId, part, input)),
    editSchedule: (part: SchedulePart, changes: ScheduleChanges) => applySchedule(scheduleService.editSchedule(vehicleId, part, changes)),
    deleteSchedule: (part: SchedulePart) => applySchedule(scheduleService.deleteSchedule(vehicleId, part)),
    setHidden: (part: SchedulePart, hidden: boolean) => applySchedule(scheduleService.setHidden(vehicleId, part, hidden)),
  };
}

export type VehicleDetails = ReturnType<typeof useVehicleDetails>;
