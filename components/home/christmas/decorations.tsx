/** A string of lights along the top of the page. The two glow layers twinkle in turn. */
export function Lights() {
  return (
    <div className="xmas-lights" aria-hidden="true">
      <span className="xmas-glow" />
      <span className="xmas-glow" />
    </div>
  );
}

/** Sits on the top right of the 36px profile photo. */
export function SantaHat() {
  return (
    <svg className="santa-hat" width="34" height="28" viewBox="0 0 34 28" aria-hidden="true">
      <path d="M4 20C5 10 11 3 19 3c6 0 10 4 11 12l-3 1c-1-3-2.500-4.500-4.500-5 1.500 3 2.500 6 2.500 9z" fill="#d92d33" />
      <path d="M19.500 7.500c1.500 1 2.400 2.200 3 3.500 1.500 3 2.500 6 2.500 9h-4c0-5-.5-9-1.500-12.500z" fill="#b01f27" />
      <circle cx="28.700" cy="17" r="3.300" fill="#fff" stroke="#c9d5e2" strokeWidth=".6" />
      <rect x="1.500" y="18.500" width="25.500" height="6.500" rx="3.250" fill="#fff" stroke="#c9d5e2" strokeWidth=".6" />
    </svg>
  );
}
