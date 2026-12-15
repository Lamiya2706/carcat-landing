import { useEffect, useState } from "react";
import { useMoveVehicle, useVehicleList } from "./queries";
import type { MileageSort } from "./types";

export const PAGE_SIZE = 7;
const SEARCH_DEBOUNCE_MS = 250;

/** Search (debounced) and paging for the My Cars table, on top of the cached vehicle list. */
export function useVehicles() {
  const [search, setSearchState] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSortState] = useState<MileageSort | undefined>();

  // wait until typing pauses before asking the backend
  useEffect(() => {
    const id = setTimeout(() => setQuery(search), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [search]);

  const listQuery = { search: query, page, pageSize: PAGE_SIZE, sort };
  const list = useVehicleList(listQuery);
  const move = useMoveVehicle(listQuery);
  // the whole garage (the count in the title) is the unfiltered first page's total
  const garage = useVehicleList({ search: "", page: 1, pageSize: PAGE_SIZE });

  const setSearch = (value: string) => {
    setSearchState(value);
    setPage(1);
  };

  const total = list.data?.total ?? 0;
  return {
    search,
    setSearch,
    /** True while the search box text has not been searched yet or a request is running. */
    pending: list.isFetching || search !== query,
    hasSearch: query.trim() !== "",
    garageSize: garage.data?.total ?? null,
    status: list.isError ? ("error" as const) : list.isPending ? ("loading" as const) : ("ready" as const),
    vehicles: list.data?.items ?? [],
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    setPage,
    retry: () => list.refetch(),
    sort,
    /** Mileage sort: none → highest first → lowest first → none. */
    cycleSort: () => {
      setSortState((s) => (s === undefined ? "mileageDesc" : s === "mileageDesc" ? "mileageAsc" : undefined));
      setPage(1);
    },
    /** Drag-to-reorder: puts car `id` where car `toId` is. */
    moveVehicle: (id: string, toId: string) => move.mutate({ id, toId }),
  };
}
