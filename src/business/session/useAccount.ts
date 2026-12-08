import { useEffect, useState } from "react";
import { accountService, type Account } from "./accountService";

/** Loads the signed-in account once. `null` while loading or when it could not be loaded. */
export function useAccount(): Account | null {
  const [account, setAccount] = useState<Account | null>(null);
  useEffect(() => {
    let active = true;
    accountService
      .getAccount()
      .then((a) => active && setAccount(a))
      .catch(() => active && setAccount(null));
    return () => {
      active = false;
    };
  }, []);
  return account;
}
