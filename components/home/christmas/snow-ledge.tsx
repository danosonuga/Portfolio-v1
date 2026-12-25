import { CHRISTMAS } from "./config";

/**
 * A surface that snow settles on. Put it in a positioned parent, on the top edge
 * of the thing below it, and set --ledge-radius to its corner radius. `<Snow>` finds these, lands flakes on them and draws the
 * drift, so the drift scrolls with its element.
 */
export function SnowLedge({ max, ground = false }: { max: number; ground?: boolean }) {
  if (!CHRISTMAS) return null;
  return (
    <canvas
      className={ground ? "snow-ledge snow-ground" : "snow-ledge"}
      aria-hidden="true"
      data-max={max}
    />
  );
}
