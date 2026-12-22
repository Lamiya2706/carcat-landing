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
  return (
    <div className="ny-scene" aria-hidden="true">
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
      <div className="ny-car">
        <svg className="ny-beam" viewBox="0 0 260 100" preserveAspectRatio="none">
          <defs><linearGradient id="ny-beam"><stop offset="0" stopColor="#FFE27A" stopOpacity=".7" /><stop offset="1" stopColor="#FFE27A" stopOpacity="0" /></linearGradient></defs>
          <path d="M0 38L260 0V100L0 56Z" fill="url(#ny-beam)" />
        </svg>
        <Drawing className="ny-body" svg={car} />
      </div>
    </div>
  );
}
