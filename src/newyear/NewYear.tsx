import { Suspense, lazy, useEffect, useState } from "react";
import { isNewYear } from "./season";
import "./newyear.css";

// The drawings live in their own chunk, so the page never waits for them.
const Scene = lazy(() => import("./Scene"));

/** Small New Year wish above the headline. */
export function NewYearGreeting({ text }: { text: string }) {
  if (!isNewYear()) return null;
  return (
    <p className="ny-greet">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="currentColor" /></svg>
      <span>{text}</span>
    </p>
  );
}

/** The hero's New Year scene: snowy hills in light mode, Baku at night in dark mode. Fetched once the page has loaded and is idle. */
export function NewYearScene({ dark }: { dark: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!isNewYear()) return;
    let timer = 0;
    const start = () => { timer = window.setTimeout(() => setReady(true), 300); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => { window.removeEventListener("load", start); window.clearTimeout(timer); };
  }, []);
  if (!ready) return null;
  return <Suspense fallback={null}><Scene key={String(dark)} dark={dark} /></Suspense>;
}
