import type { CSSProperties } from "react";

// Icônes au trait, reprises du design.
type P = { size?: number; className?: string };

export function Fleche({ size = 18 }: P) {
  return (
    <svg className="ico arrow" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}
export function Plus({ size = 24 }: P) {
  return (
    <svg className="ico plus" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}
export function Moins({ size = 18 }: P) {
  return (
    <svg className="ico minus" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14" />
    </svg>
  );
}
export function Pause({ size = 24 }: P) {
  return (
    <svg className="ico pause" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}
export function Lecture({ size = 24 }: P) {
  return (
    <svg className="ico play" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.500v15l12-7.500z" />
    </svg>
  );
}
export function Precedent({ size = 20 }: P) {
  return (
    <svg className="ico prev" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}
export function Suivant({ size = 20 }: P) {
  return (
    <svg className="ico next" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
export function Ampoule({ size = 20 }: P) {
  return (
    <svg className="ico bulb" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path className="mv" d="M8.500 16.500c0-2-3-3.200-3-7a6.500 6.500 0 0 1 13 0c0 3.800-3 5-3 7z" />
      <path d="M9.500 20h5M10.500 16.500v-4l-2-2M13.500 16.500v-4l2-2" />
    </svg>
  );
}
export function SoleilLune() {
  return (
    <span className="sunmoon">
      <svg className="ico sun" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
      <svg className="ico moon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z" />
      </svg>
    </span>
  );
}
export function Burger() {
  return (
    <svg className="ico burger" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

export function Grain({ style }: { style: CSSProperties }) {
  return (
    <svg className="kern" viewBox="0 0 34 34" style={style} aria-hidden="true">
      <path
        d="M9 18c-6-3-3-12 4-10 2-7 13-6 12 1 7 1 7 11 0 12-1 7-11 8-12 2-4 1-6-2-4-5z"
        fill="#faf9f5"
        stroke="#e8a55a"
        strokeWidth="1.500"
      />
    </svg>
  );
}
