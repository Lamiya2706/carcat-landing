import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useLocaleContext } from "../i18n/LocaleContext";
import { clearPhotoRequest, isPhotoPending, markPhotoRequested, mayAskForPhoto } from "./photo/photoRequests";
import { forgetReplacedPhoto, photoFieldsChanged, photoFingerprint, rememberReplacedPhoto, replacedPhoto } from "./photo/photoRefresh";
import { readCachedPhoto, rememberPhoto } from "./photo/photoCache";
import { isReadableImage } from "./photo/readableImage";
import type { NewSchedule, ScheduleChanges, VehicleSchedule } from "./schedule/types";
import { moveId } from "./order/carOrder";
import type { NewVehicle, Vehicle, VehiclePage, VehicleQuery } from "./types";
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
  photo: (id: string) => [...carKeys.all, "photo", id] as const,
  /** The copy of the photo kept in this browser (Cache Storage). */
  keptPhoto: (id: string) => [...carKeys.all, "keptPhoto", id] as const,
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

/**
 * Drag-to-reorder on My Cars: the shown page changes at once, then every list is read again
 * (the order is kept in this browser, so the write cannot fail on the network).
 */
export function useMoveVehicle(query: VehicleQuery) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, toId }: { id: string; toId: string }) => vehicleService.moveVehicle(id, toId),
    onMutate: async ({ id, toId }) => {
      await client.cancelQueries({ queryKey: carKeys.lists() });
      client.setQueryData<VehiclePage>(carKeys.list(query), (page) => {
        if (!page) return page;
        const order = moveId(page.items.map((v) => v.id), id, toId);
        return { ...page, items: order.map((vid) => page.items.find((v) => v.id === vid)!) };
      });
    },
    onSettled: () => client.invalidateQueries({ queryKey: carKeys.lists() }),
  });
}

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

/**
 * Edits the car. When the edit changes what the AI photo shows (make, model, year, colour or plate),
 * a new photo is asked for; other edits keep the photo.
 */
export function useUpdateVehicle(id: string) {
  const client = useQueryClient();
  const saved = useCarSaved();
  const refreshPhoto = useRefreshCarPhoto(id);
  return useMutation({
    mutationFn: (changes: NewVehicle) => vehicleService.updateVehicle(id, changes),
    // a copy of the car as it was, before the edit: from its detail cache (Vehicle details) or from a
    // cached list (Maintenance and My Cars read the car from the list)
    onMutate: () => {
      const fromLists = client
        .getQueriesData<VehiclePage>({ queryKey: carKeys.lists() })
        .flatMap(([, page]) => page?.items ?? [])
        .find((v) => v.id === id);
      const before = client.getQueryData<Vehicle | null>(carKeys.detail(id)) ?? fromLists;
      return { before: before ? { ...before } : undefined };
    },
    onSuccess: (result, _changes, context) => {
      if (!result.ok) return;
      if (context?.before && photoFieldsChanged(context.before, result.vehicle)) void refreshPhoto();
      return saved(result.vehicle);
    },
  });
}

/**
 * Asks for a new AI photo of a car that already has one. The old photo is put aside (and remembered by
 * fingerprint, since the backend may hand it out until the new one is ready), so the waiting animation
 * shows until the new photo arrives. If the request fails, the old photo comes back.
 */
function useRefreshCarPhoto(id: string) {
  const client = useQueryClient();
  return async () => {
    const old = client.getQueryData<Blob | null>(carKeys.photo(id)) ?? client.getQueryData<Blob | null>(carKeys.keptPhoto(id)) ?? null;
    if (old) rememberReplacedPhoto(id, await photoFingerprint(old));
    markPhotoRequested(id);
    client.setQueryData(carKeys.photo(id), null);
    client.setQueryData(carKeys.keptPhoto(id), null);
    await rememberPhoto(id, null);
    try {
      await vehicleService.generatePhoto(id);
    } catch {
      clearPhotoRequest(id);
      forgetReplacedPhoto(id);
      await client.invalidateQueries({ queryKey: carKeys.photo(id) });
    }
  };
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
      client.removeQueries({ queryKey: carKeys.photo(id) });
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
  add: useScheduleMutation(id, ({ itemId, input }: { itemId: string; input: NewSchedule }) => scheduleService.addSchedule(id, itemId, input)),
  edit: useScheduleMutation(id, ({ itemId, changes }: { itemId: string; changes: ScheduleChanges }) => scheduleService.editSchedule(id, itemId, changes)),
  setHidden: useScheduleMutation(id, ({ itemId, hidden }: { itemId: string; hidden: boolean }) => scheduleService.setHidden(id, itemId, hidden)),
  recalculate: useScheduleMutation(id, () => scheduleService.recalculate(id)),
});

/**
 * The car's photo (stale-while-revalidate): the copy kept in this browser shows at once, while the backend's
 * is fetched and then replaces it (and the kept copy). While `poll` is on (a new photo was just asked for)
 * the backend is asked again every 5 seconds, so the new one shows up when it is ready.
 */
export function useCarPhoto(id: string, poll = false) {
  const kept = useQuery({ queryKey: carKeys.keptPhoto(id), queryFn: () => readCachedPhoto(id), staleTime: Infinity });
  const live = useQuery({
    queryKey: carKeys.photo(id),
    // a file that doesn't open as a picture is not the photo yet
    queryFn: async () => {
      const fetched = await vehicleService.getPhoto(id);
      const blob = fetched && (await isReadableImage(fetched)) ? fetched : null;
      const replaced = replacedPhoto(id);
      if (replaced && blob) {
        // a new photo is being made: the old one doesn't count as it (once the wait is over, it does)
        if (isPhotoPending(id) && (await photoFingerprint(blob)) === replaced) return null;
        forgetReplacedPhoto(id);
      }
      await rememberPhoto(id, blob);
      return blob;
    },
    staleTime: 5 * 60_000,
    refetchInterval: poll ? 5_000 : false,
  });
  // the wait is over: look once more, so a photo that was put aside for a new one shows again if none came
  const { refetch } = live;
  const wasPolling = useRef(poll);
  useEffect(() => {
    if (wasPolling.current && !poll) void refetch();
    wasPolling.current = poll;
  }, [poll, refetch]);
  const data = live.data !== undefined ? live.data : (kept.data ?? undefined);
  return {
    /** The photo, null when the car has none, undefined while not known yet. */
    data,
    /** Nothing to show yet: no kept copy and the backend hasn't answered (the skeleton shows). */
    isPending: data === undefined && (live.isPending || kept.isPending),
    /** The backend said this car has no photo. */
    missing: live.isSuccess && live.data === null,
  };
}

export const useGenerateCarPhoto = (id: string) => useMutation({ mutationFn: () => vehicleService.generatePhoto(id) });

/**
 * Asks for an AI photo of a car that has none, without a button: once its photo is known to be missing,
 * and not again for a while. CarPhoto then shows the waiting animation until the photo is there.
 */
export function useAutoCarPhoto(id: string) {
  const { missing } = useCarPhoto(id);
  const generate = useGenerateCarPhoto(id);
  useEffect(() => {
    if (!missing || !mayAskForPhoto(id)) return;
    markPhotoRequested(id);
    generate.mutate(undefined, { onError: () => clearPhotoRequest(id) });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per car, when its photo turns out missing
  }, [missing, id]);
}

/** Right after a car is added: ask for its photo straight away. */
export function requestPhotoFor(id: string) {
  markPhotoRequested(id);
  vehicleService.generatePhoto(id).catch(() => clearPhotoRequest(id));
}
