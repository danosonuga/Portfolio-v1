"use client";

import { setSnow, useSnow } from "./snow-store";

export function SnowToggle() {
  const on = useSnow();
  const label = on ? "Stop the snow" : "Let it snow";
  return (
    <button type="button" className="theme-icon snow-toggle" data-on={on} onClick={() => setSnow(!on)} aria-label={label} title={label}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5M4.2 10.7l3.4-.9-.9-3.4M19.8 13.3l-3.4.9.9 3.4M4.2 13.3l3.4.9-.9 3.4M19.8 10.7l-3.4-.9.9-3.4" />
      </svg>
    </button>
  );
}
