import { useEffect, useState } from "react";

/** Whole seconds left until `until` (ms timestamp), ticking while it is in the future. */
export function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    // start from the real time now, not from when the component first rendered
    setNow(Date.now());
    if (until <= Date.now()) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [until]);
  return Math.max(0, Math.ceil((until - now) / 1000));
}

/** 75 -> "01:15" */
export const formatMmSs = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
