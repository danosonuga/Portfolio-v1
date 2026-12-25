import { useSyncExternalStore } from "react";
import { SNOW_KEY } from "./config";

const listeners = new Set<() => void>();
let on: boolean | undefined;

function read() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(SNOW_KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function setSnow(next: boolean) {
  on = next;
  try {
    localStorage.setItem(SNOW_KEY, next ? "on" : "off");
  } catch {}
  listeners.forEach((fn) => fn());
}

export const useSnow = () => useSyncExternalStore(subscribe, read, () => true);
