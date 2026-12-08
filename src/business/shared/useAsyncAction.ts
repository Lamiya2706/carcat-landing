import { useCallback, useState } from "react";

const FAILED = "Something went wrong. Please try again.";

/** Runs one request at a time and keeps its pending state and error (an English source string for t()). */
export function useAsyncAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | undefined> => {
    setPending(true);
    setError("");
    try {
      return await action();
    } catch {
      setError(FAILED);
      return undefined;
    } finally {
      setPending(false);
    }
  }, []);

  return { pending, error, setError, run };
}
