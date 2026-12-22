import logo from "../assets/carcat-logo.png";
import { isNewYear } from "./season";
import "./newyear.css";

/** Header logo. During the New Year season the cat wears a Santa hat. */
export default function Logo() {
  const img = <img src={logo} className="cc-logo" alt="CarCat, always ready to drive" style={{ height: "40px", width: "auto", display: "block" }} />;
  if (!isNewYear()) return img;
  return (
    <span className="ny-logo">
      {img}
      <svg className="ny-hat" viewBox="0 0 200 140" aria-hidden="true">
        <g className="ny-hat-line" fill="none" stroke="#8FA6BC" strokeWidth="7"><circle cx="186" cy="56" r="18" /><rect x="14" y="98" width="166" height="34" rx="17" /></g>
        <path d="M26 108Q40-8 112-12Q170-8 188 50Q162 36 148 48Q164 78 168 108Z" fill="#E2331F" />
        <path d="M112-12Q170-8 188 50Q162 36 148 48Q140 14 112-12Z" fill="#B82A1A" />
        <circle cx="186" cy="56" r="18" fill="#fff" /><rect x="14" y="98" width="166" height="34" rx="17" fill="#fff" />
      </svg>
    </span>
  );
}
