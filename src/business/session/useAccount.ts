import { useQuery } from "@tanstack/react-query";
import { accountService, type Account } from "./accountService";

/** The signed-in account, loaded once per visit. `null` while loading or when it could not be loaded. */
export function useAccount(): Account | null {
  const { data } = useQuery({ queryKey: ["account"], queryFn: () => accountService.getAccount(), staleTime: Infinity });
  return data ?? null;
}
