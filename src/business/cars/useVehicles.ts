import { useEffect, useState } from "react";
import { vehicleService } from "./vehicleService";
import type { VehiclePage } from "./types";

export const PAGE_SIZE = 7;
const SEARCH_DEBOUNCE_MS = 250;

type State =
  | { status: "loading"; data?: VehiclePage }
  | { status: "ready"; data: VehiclePage }
  | { status: "error"; data?: VehiclePage };

/** Search, paging and loading state for the My Cars table. */
export function useVehicles() {
  const [search, setSearchState] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [state, setState] = useState<State>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  /** Cars in the whole garage (the count in the title), known after the first unfiltered load. */
  const [garageSize, setGarageSize] = useState<number | null>(null);

  // wait until typing pauses before asking the backend
  useEffect(() => {
    const id = setTimeout(() => setQuery(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    let active = true;
    setState((s) => ({ status: "loading", data: s.data }));
    vehicleService
      .listVehicles({ search: query, page, pageSize: PAGE_SIZE })
      .then((data) => {
        if (!active) return;
        setState({ status: "ready", data });
        if (query.trim() === "") setGarageSize(data.total);
      })
      .catch(() => active && setState((s) => ({ status: "error", data: s.data })));
    return () => {
      active = false;
    };
  }, [query, page, reloadKey]);

  const setSearch = (value: string) => {
    setSearchState(value);
    setPage(1);
  };

  const total = state.data?.total ?? 0;
  return {
    search,
    setSearch,
    /** True while the search box text has not been searched yet or a request is running. */
    pending: state.status === "loading" || search !== query,
    hasSearch: query.trim() !== "",
    garageSize,
    status: state.status,
    vehicles: state.data?.items ?? [],
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    setPage,
    retry: () => setReloadKey((k) => k + 1),
  };
}
