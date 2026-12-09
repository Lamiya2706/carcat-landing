import { useEffect } from "react";
import { businessPath } from "../paths";
import { freshSession, REFRESH_MARGIN_MS } from "./refresh";

const RETRY_MS = 30_000;

/**
 * Keeps a signed-in page's access token fresh: refreshes it shortly before it runs out (and when the tab
 * comes back), and sends the person to log in when the session can't be renewed.
 */
export function useSessionKeeper() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    const check = async () => {
      clearTimeout(timer);
      try {
        const session = await freshSession();
        if (stopped) return;
        if (!session) return location.replace(businessPath("login"));
        if (session.accessExpiresAt) timer = setTimeout(check, Math.max(session.accessExpiresAt - REFRESH_MARGIN_MS - Date.now(), 1_000));
      } catch {
        // offline or server trouble: keep the page and try again soon
        if (!stopped) timer = setTimeout(check, RETRY_MS);
      }
    };
    const onVisible = () => document.visibilityState === "visible" && check();

    check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
}
