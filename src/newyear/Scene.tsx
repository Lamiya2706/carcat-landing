import { useEffect, useRef, useState } from "react";
import baku from "./baku.svg?raw";
import car from "./car.svg?raw";
import hills from "./hills.svg?raw";
import wheel from "./wheel.svg?raw";

const Drawing = ({ svg, className }: { svg: string; className: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;

const RAYS = Array.from({ length: 32 }, (_, i) => i);
const Burst = ({ n, a, b }: { n: number; a: string; b: string }) => (
  <svg className={`ny-burst ny-burst-${n}`} viewBox="-100 -100 200 200">
    {RAYS.map((i) => <path key={i} transform={`rotate(${i * 11.25})`} d={i % 2 ? "M0-44V-62" : "M0-70V-96"} stroke={i % 2 ? b : a} strokeWidth="3" strokeLinecap="round" />)}
  </svg>
);

export default function Scene({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);

  // the car arrives and 2026 turns into 2027 when the visitor can see it, and again each time they come back
  useEffect(() => {
    const row = ref.current?.querySelector(".ny-row");
    if (!row || typeof IntersectionObserver === "undefined") return setPlay(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio > 0.6) setPlay(true);
      else if (!e.isIntersecting) setPlay(false);
    }, { threshold: [0, 0.61] });
    io.observe(row);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={"ny-scene" + (play ? " ny-play" : "")} aria-hidden="true">
      {dark ? (
        <>
          <div className="ny-stars" />
          <Burst n={1} a="#C6F24E" b="#ffffff" />
          <Burst n={2} a="#7CC4FF" b="#ffffff" />
          <Burst n={3} a="#F2503F" b="#FFB547" />
          <Drawing className="ny-ground" svg={baku} />
          <Drawing className="ny-ferris" svg={wheel} />
        </>
      ) : (
        <>
          <div className="ny-snow ny-snow-1" />
          <div className="ny-snow ny-snow-2" />
          <Drawing className="ny-ground" svg={hills} />
        </>
      )}
      <div className="ny-row">
        <div className="ny-car">
          <svg className="ny-beam" viewBox="0 0 260 100" preserveAspectRatio="none">
            <defs><linearGradient id="ny-beam"><stop offset="0" stopColor="#FFE27A" stopOpacity=".7" /><stop offset="1" stopColor="#FFE27A" stopOpacity="0" /></linearGradient></defs>
            <path d="M0 38L260 0V100L0 56Z" fill="url(#ny-beam)" />
          </svg>
          <Drawing className="ny-body" svg={car} />
        </div>
        <div className="ny-year">
          <span className="ny-digit">2</span>
          <span className="ny-digit">0</span>
          <span className="ny-digit">2</span>
          <span className="ny-digit ny-last">
            <span className="ny-strip"><span>6</span><span>7</span></span>
          </span>
          <svg className="ny-line" viewBox="0 0 300 24" preserveAspectRatio="none"><path pathLength="1" d="M4 16C80 4 200 4 296 12" fill="none" stroke="#C6F24E" strokeWidth="9" strokeLinecap="round" /></svg>
        </div>
      </div>
    </div>
  );
}
