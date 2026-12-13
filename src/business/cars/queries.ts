import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocaleContext } from "../i18n/LocaleContext";
import type { Drivetrain, NewSchedule, ScheduleChanges, SchedulePart, VehicleSchedule } from "./schedule/types";
import type { NewVehicle, Vehicle, VehicleQuery } from "./types";
import { catalogService, scheduleService, vehicleService } from "./vehicleService";

/**
 * React Query hooks over the car services. Screens use these, never the services directly,
 * so caching and refreshing after a change live in one place.
 */
export const carKeys = {
  all: ["cars"] as const,
  lists: () => [...carKeys.all, "list"] as const,
  list: (query: VehicleQuery) => [...carKeys.lists(), query] as const,
  detail: (id: string) => [...carKeys.all, "detail", id] as const,
  schedule: (id: string) => [...carKeys.all, "schedule", id] as const,
  vin: (vin: string) => [...carKeys.all, "vin", vin] as const,
  makes: () => ["catalog", "makes"] as const,
  models: (make: string) => ["catalog", "models", make] as const,
  /** Names in these lists follow the language. */
  catalog: (list: "engineTypes" | "colors" | "bodyTypes" | "years", lang: string) => ["catalog", list, lang] as const,
};

export const useVehicleList = (query: VehicleQuery) =>
  useQuery({ queryKey: carKeys.list(query), queryFn: () => vehicleService.listVehicles(query), placeholderData: keepPreviousData });

export const useVehicle = (id: string | null) =>
  useQuery({ queryKey: carKeys.detail(id ?? ""), queryFn: () => vehicleService.getVehicle(id!), enabled: Boolean(id) });

export const useSchedule = (id: string | null, enabled = true) =>
  useQuery({ queryKey: carKeys.schedule(id ?? ""), queryFn: () => scheduleService.getSchedule(id!), enabled: Boolean(id) && enabled });

export const useMakes = () => useQuery({ queryKey: carKeys.makes(), queryFn: () => catalogService.listMakes(), staleTime: Infinity });

export const useModels = (make: string) =>
  useQuery({ queryKey: carKeys.models(make), queryFn: () => catalogService.listModels(make), enabled: make !== "", staleTime: Infinity });

/** Engine types, colours, body types and years for the vehicle forms, in the current language. */
export function useVehicleCatalog() {
  const { lang } = useLocaleContext();
  const engineTypes = useQuery({ queryKey: carKeys.catalog("engineTypes", lang), queryFn: () => catalogService.listEngineTypes(), staleTime: Infinity });
  const colors = useQuery({ queryKey: carKeys.catalog("colors", lang), queryFn: () => catalogService.listColors(), staleTime: Infinity });
  const bodyTypes = useQuery({ queryKey: carKeys.catalog("bodyTypes", lang), queryFn: () => catalogService.listBodyTypes(), staleTime: Infinity });
  const years = useQuery({ queryKey: carKeys.catalog("years", lang), queryFn: () => catalogService.listYears(), staleTime: Infinity });
  return {
    engineTypes: engineTypes.data ?? [],
    colors: colors.data ?? [],
    bodyTypes: bodyTypes.data ?? [],
    years: years.data ?? [],
  };
}

/** Looks a complete VIN up (decoder or existing car) while the Add vehicle form is filled in. */
export const useVinCheck = (vin: string, enabled: boolean) =>
  useQuery({ queryKey: carKeys.vin(vin), queryFn: () => vehicleService.checkVin(vin), enabled, staleTime: Infinity, retry: false });

/** After a car changes: put it in its detail cache and refresh the lists. */
function useCarSaved() {
  const client = useQueryClient();
  return (vehicle: Vehicle) => {
    client.setQueryData(carKeys.detail(vehicle.id), vehicle);
    return client.invalidateQueries({ queryKey: carKeys.lists() });
  };
}

export function useAddVehicle() {
  const saved = useCarSaved();
  return useMutation({
    mutationFn: (input: NewVehicle) => vehicleService.addVehicle(input),
    onSuccess: (result) => (result.ok ? saved(result.vehicle) : undefined),
  });
}

export function useUpdateVehicle(id: string) {
  const saved = useCarSaved();
  return useMutation({
    mutationFn: (changes: NewVehicle) => vehicleService.updateVehicle(id, changes),
    onSuccess: (result) => (result.ok ? saved(result.vehicle) : undefined),
  });
}

export function useUpdateMileage(id: string) {
  const saved = useCarSaved();
  return useMutation({ mutationFn: (km: number) => vehicleService.updateMileage(id, km), onSuccess: saved });
}

export function useDeleteVehicle(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => vehicleService.deleteVehicle(id),
    onSuccess: () => {
      client.removeQueries({ queryKey: carKeys.detail(id) });
      client.removeQueries({ queryKey: carKeys.schedule(id) });
      return client.invalidateQueries({ queryKey: carKeys.lists() });
    },
  });
}

/** Every schedule change answers with the whole new schedule, which replaces the cached one. */
function useScheduleMutation<T>(id: string, request: (input: T) => Promise<VehicleSchedule>) {
  const client = useQueryClient();
  return useMutation({ mutationFn: request, onSuccess: (schedule) => client.setQueryData(carKeys.schedule(id), schedule) });
}

export const useScheduleActions = (id: string) => ({
  add: useScheduleMutation(id, ({ part, input }: { part: SchedulePart; input: NewSchedule }) => scheduleService.addSchedule(id, part, input)),
  edit: useScheduleMutation(id, ({ part, changes }: { part: SchedulePart; changes: ScheduleChanges }) => scheduleService.editSchedule(id, part, changes)),
  remove: useScheduleMutation(id, (part: SchedulePart) => scheduleService.deleteSchedule(id, part)),
  setHidden: useScheduleMutation(id, ({ part, hidden }: { part: SchedulePart; hidden: boolean }) => scheduleService.setHidden(id, part, hidden)),
  setDrivetrain: useScheduleMutation(id, (drivetrain: Drivetrain) => scheduleService.setDrivetrain(id, drivetrain)),
});
