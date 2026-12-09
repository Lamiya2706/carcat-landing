import { useQuery } from "@tanstack/react-query";
import { historyService } from "./historyService";
import type { ShareOptions } from "./types";

export const historyKeys = {
  all: ["history"] as const,
  visits: (vehicleId: string) => [...historyKeys.all, "visits", vehicleId] as const,
  share: (vehicleId: string, options: ShareOptions) => [...historyKeys.all, "share", vehicleId, options] as const,
};

export const useServiceVisits = (vehicleId: string) =>
  useQuery({ queryKey: historyKeys.visits(vehicleId), queryFn: () => historyService.listVisits(vehicleId) });

/** A fresh link per car and options; it is fetched again once it expires, and never reused after the dialog closes. */
export const useShareLink = (vehicleId: string, options: ShareOptions) =>
  useQuery({
    queryKey: historyKeys.share(vehicleId, options),
    queryFn: () => historyService.createShareLink(vehicleId, options),
    staleTime: Infinity,
    gcTime: 0,
  });
