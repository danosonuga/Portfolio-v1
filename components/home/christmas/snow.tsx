"use client";

import { useEffect, useRef } from "react";
import { useSnow } from "./snow-store";

/** Drift columns are this many CSS pixels wide. */
const COL = 2;
/** How far a drift hangs down over the edge it sits on. */
const LIP = 3;

type Flake = { x: number; y: number; r: number; speed: number; vx: number; vy: number; sway: number; phase: number; lands: boolean };

/** Snow kicked up by the pointer. */
type Puff = { x: number; y: number; vx: number; vy: number; r: number };

type Seen = { l: Ledge; left: number; right: number; base: number; scale: number };

type Ledge = {
  el: HTMLCanvasElement;
  width: number;
  height: number;
  max: number;
  radius: number;
  ground: boolean;
  /** Snow depth per column. */
  depth: Float32Array;
  /** Deepest each column may get: drifts taper off towards the ends. */
  limit: Float32Array;
  dirty: boolean;
};

/** Snow is shaded blue-grey on the white page and is plain white on the dark one. */
const PALETTE = {
  light: { flake: "#a9c0d8", top: "#f3f8fd", mid: "#e2ecf6", foot: "#c2d4e6", rim: "#a3bad1" },
  dark: { flake: "#ffffff", top: "#ffffff", mid: "#fbfdff", foot: "#d5e1ee", rim: "" },
};
type Palette = (typeof PALETTE)["light"];
const palette = () => (document.documentElement.dataset.theme === "dark" ? PALETTE.dark : PALETTE.light);

const MAX_PUFFS = 400;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function pile(l: Ledge, x: number, amount: number, spread: number) {
  const mid = x / COL;
  const reach = Math.ceil((spread * 2.5) / COL);
  for (let c = Math.max(0, Math.floor(mid - reach)); c <= Math.min(l.depth.length - 1, mid + reach); c++) {
    const d = ((c - mid) * COL) / spread;
    const room = 1 - l.depth[c] / Math.max(l.limit[c], 0.01);
    if (room > 0) l.depth[c] = Math.min(l.limit[c], l.depth[c] + amount * Math.exp(-d * d) * room);
  }
  l.dirty = true;
}

/** Size the canvas to its element and give it a first dusting, or stretch the snow it already had. */
function fit(l: Ledge, dpr: number, dusting: number) {
  const width = l.el.offsetWidth;
  const height = l.el.offsetHeight;
  if (!width || (width === l.width && height === l.height)) return;
  const old = l.depth;
  const n = Math.ceil(width / COL) + 1;
  l.radius = l.ground ? 0 : parseFloat(getComputedStyle(l.el).getPropertyValue("--ledge-radius")) || 0;
  l.width = width;
  l.height = height;
  l.depth = new Float32Array(n);
  l.limit = new Float32Array(n);
  const seed = Math.random() * 100;
  for (let c = 0; c < n; c++) {
    const x = c * COL;
    const wave = 0.78 + 0.14 * Math.sin(x / 47 + seed) + 0.08 * Math.sin(x / 19 + seed * 2);
    const edge = Math.min(1, Math.min(x, width - x) / 34);
    l.limit[c] = l.max * wave * (l.ground ? 1 : Math.sin((Math.max(0, edge) * Math.PI) / 2));
    l.depth[c] = old.length ? Math.min(l.limit[c], old[Math.floor((c / n) * old.length)]) : l.limit[c] * dusting;
  }
  l.el.width = Math.round(width * dpr);
  l.el.height = Math.round(height * dpr);
  l.dirty = true;
}

/** Sweep away the snow around x. Returns how much came off, in square pixels. */
function sweep(l: Ledge, x: number, reach: number) {
  let off = 0;
  const from = Math.max(0, Math.ceil((x - reach) / COL));
  const to = Math.min(l.depth.length - 1, Math.floor((x + reach) / COL));
  for (let c = from; c <= to; c++) {
    const d = (c * COL - x) / reach;
    const take = l.depth[c] * 0.55 * (1 - d * d);
    l.depth[c] -= take;
    off += take * COL;
  }
  if (off > 0) l.dirty = true;
  return off;
}

function draw(l: Ledge, dpr: number, colors: Palette) {
  const ctx = l.el.getContext("2d");
  if (!ctx) return;
  l.dirty = false;
  const base = l.ground ? l.height : l.height - l.radius;
  // The edge the snow rests on, following the element's rounded corners.
  const edge = (x: number) => {
    const inset = Math.max(0, l.radius - Math.min(x, l.width - x));
    return base + l.radius - Math.sqrt(Math.max(0, l.radius * l.radius - inset * inset));
  };
  const last = l.depth.length - 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, l.width, l.height);
  ctx.beginPath();
  ctx.moveTo(0, edge(0));
  for (let c = 0; c <= last; c++) {
    const x = Math.min(l.width, c * COL);
    const around = (l.depth[Math.max(0, c - 1)] + l.depth[c] * 2 + l.depth[Math.min(last, c + 1)]) / 4;
    ctx.lineTo(x, edge(x) - around);
  }
  for (let c = last; c >= 0; c--) {
    const x = Math.min(l.width, c * COL);
    ctx.lineTo(x, edge(x) + Math.min(LIP, l.depth[c] * 0.4));
  }
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, base - l.max, 0, base + LIP);
  fill.addColorStop(0, colors.top);
  fill.addColorStop(0.55, colors.mid);
  fill.addColorStop(1, colors.foot);
  ctx.fillStyle = fill;
  ctx.fill();
  if (!colors.rim) return;
  // A thin rim along the top keeps the drift readable against white.
  ctx.beginPath();
  for (let c = 0; c <= last; c++) {
    const x = Math.min(l.width, c * COL);
    const around = (l.depth[Math.max(0, c - 1)] + l.depth[c] * 2 + l.depth[Math.min(last, c + 1)]) / 4;
    if (around > 2.5) ctx.lineTo(x, edge(x) - around + 0.5);
    else ctx.moveTo(x, edge(x) - around + 0.5);
  }
  ctx.strokeStyle = colors.rim;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * Snow falling over the page. Some flakes drift past; the rest settle on any <SnowLedge>.
 * Moving the pointer blows flakes about and brushes settled snow off; clicking an empty
 * part of the page throws up a puff, which settles again where it falls.
 */
export function Snow() {
  const on = useSnow();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const ledges = useRef(new Map<HTMLCanvasElement, Ledge>());

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const front = frontRef.current;
    const frontCtx = front?.getContext("2d");
    if (!canvas || !ctx || !front || !frontCtx) return;
    const known = ledges.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let column = { left: 0, right: 0 };
    let frame = 0;
    let colors = palette();
    let seen: Seen[] = [];
    let puffs: Puff[] = [];
    let frontUsed = false;
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, at: 0 };

    const makeFlake = (y: number): Flake => {
      const near = Math.random() ** 1.8;
      return {
        x: rand(-20, w + 20),
        y,
        r: 1.1 + near * 2.5,
        speed: 32 + near * 52,
        vx: 0,
        vy: 0,
        sway: rand(6, 20),
        phase: rand(0, Math.PI * 2),
        lands: Math.random() < 0.6,
      };
    };

    const findLedges = () => {
      const now = palette();
      if (now !== colors) {
        colors = now;
        known.forEach((l) => (l.dirty = true));
      }
      document.querySelectorAll<HTMLCanvasElement>("canvas.snow-ledge").forEach((el) => {
        let l = known.get(el);
        if (!l) {
          l = {
            el,
            width: 0,
            height: 0,
            max: Number(el.dataset.max),
            radius: 0,
            ground: el.classList.contains("snow-ground"),
            depth: new Float32Array(0),
            limit: new Float32Array(0),
            dirty: true,
          };
          known.set(el, l);
        }
        fit(l, dpr, still ? 0.75 : 0.45);
        if (l.dirty) draw(l, dpr, colors);
      });
      known.forEach((_, el) => {
        if (!el.isConnected) known.delete(el);
      });
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      for (const c of [canvas, front]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const col = document.querySelector(".home-col")?.getBoundingClientRect();
      if (col) column = { left: col.left, right: col.right };
      const count = Math.round(Math.min(150, Math.max(36, (w * h) / 9000)));
      flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? makeFlake(rand(-h * 0.7, 0)));
      findLedges();
    };

    resize();
    window.addEventListener("resize", resize);
    const scan = window.setInterval(findLedges, 400);

    /** The snow surface at a point on screen, if there is one there. */
    const surface = (s: Seen, px: number) => {
      const x = (px - s.left) / s.scale;
      const top = s.base - s.l.depth[Math.min(s.l.depth.length - 1, Math.max(0, Math.round(x / COL)))] * s.scale;
      return { x, top };
    };

    const kick = (x: number, y: number, vx: number, vy: number, r = rand(1, 2.8)) => {
      if (puffs.length < MAX_PUFFS) puffs.push({ x, y, vx, vy, r });
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(8, now - pointer.at) / 1000;
      const fresh = dt < 0.12;
      const dx = fresh ? e.clientX - pointer.x : 0;
      const dy = fresh ? e.clientY - pointer.y : 0;
      const x0 = e.clientX - dx;
      const y0 = e.clientY - dy;
      const clamp = (v: number) => Math.max(-1400, Math.min(1400, v));
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.vx = clamp(dx / dt);
      pointer.vy = clamp(dy / dt);
      pointer.at = now;
      if (!dx && !dy) return;
      if (e.target instanceof Element && e.target.closest(".lb")) return;
      // Walk the path the pointer took, so quick strokes don't skip over snow.
      const steps = Math.min(60, Math.ceil(Math.hypot(dx, dy) / 8));
      for (let i = 1; i <= steps; i++) {
        const px = x0 + (dx * i) / steps;
        const py = y0 + (dy * i) / steps;
        for (const s of seen) {
          if (px < s.left - 10 || px > s.right + 10) continue;
          const { x, top } = surface(s, px);
          if (py < top - 8 || py > s.base + 8) continue;
          const off = sweep(s.l, x, 14);
          const n = Math.min(5, off / 12 + (Math.random() < (off % 12) / 12 ? 1 : 0));
          for (let k = 1; k <= n; k++) {
            kick(px + rand(-10, 10), top + rand(-2, 4), pointer.vx * rand(0.1, 0.35) + rand(-50, 50), pointer.vy * 0.15 - rand(40, 170));
          }
        }
      }
    };

    const onClick = (e: MouseEvent) => {
      // Leave links, buttons, the lightbox and text being selected alone.
      if (e.target instanceof Element && e.target.closest("a, button, .lb")) return;
      if (!window.getSelection()?.isCollapsed) return;
      for (let i = 0; i < 34; i++) {
        const a = rand(0, Math.PI * 2);
        const v = rand(40, 260);
        kick(e.clientX, e.clientY, Math.cos(a) * v, Math.sin(a) * v - 90, rand(1.2, 3.6));
      }
      for (const f of flakes) {
        const dx = f.x - e.clientX;
        const dy = f.y - e.clientY;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 170) {
          f.vx += (dx / d) * (170 - d) * 2.4;
          f.vy += (dy / d) * (170 - d) * 2.4;
        }
      }
    };

    let prev = performance.now();
    let prevScroll = window.scrollY;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const scrolled = window.scrollY - prevScroll;
      prevScroll = window.scrollY;

      seen = [];
      const blowing = now - pointer.at < 90;
      const drag = Math.exp(-dt * 2.2);
      known.forEach((l) => {
        const r = l.el.getBoundingClientRect();
        if (!l.width || !r.width) return;
        if (r.bottom > 0 && r.top < h && r.right > 0 && r.left < w) {
          const scale = r.width / l.width;
          seen.push({ l, left: r.left, right: r.right, scale, base: r.bottom - (l.ground ? 0 : l.radius * scale) });
        } else if (Math.random() < dt * 2) {
          // It snows off screen too, so what you scroll to is already covered.
          pile(l, rand(0, l.width), 1.6, rand(10, 20));
        }
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = colors.flake;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        // Nearer flakes follow the page more closely as it scrolls.
        f.y -= scrolled * (0.3 + f.r * 0.15);
        if (f.y < -h) f.y += h * 2;
        const y0 = f.y;
        if (blowing) {
          const d = Math.hypot(f.x - pointer.x, f.y - pointer.y);
          if (d < 110) {
            const push = (1 - d / 110) * dt * 7;
            f.vx += pointer.vx * push;
            f.vy += pointer.vy * push;
          }
        }
        f.vx *= drag;
        f.vy *= drag;
        f.y += (f.speed + f.vy) * dt;
        f.phase += dt * 0.9;
        f.x += (Math.cos(f.phase) * f.sway + f.vx) * dt;

        let landed = false;
        if (f.lands && f.y > 0) {
          for (const s of seen) {
            if (f.x < s.left || f.x > s.right) continue;
            const { x, top } = surface(s, f.x);
            if (f.y >= top && y0 <= top + 3) {
              pile(s.l, x, 0.7 + f.r * 0.7, 8 + f.r * 3);
              landed = true;
              break;
            }
          }
        }
        if (landed || f.y > h + 8 || f.x < -60 || f.x > w + 60) {
          flakes[i] = makeFlake(rand(-60, -8));
          continue;
        }
        // Fainter inside the text column, so flakes don't read as punctuation.
        const inside = Math.min(1, Math.max(0, Math.min(f.x - column.left, column.right - f.x) / 40 + 0.5));
        ctx.globalAlpha = (0.55 + Math.min(0.4, f.r * 0.12)) * (1 - inside * 0.6);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (puffs.length || frontUsed) {
        frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        frontCtx.clearRect(0, 0, w, h);
        frontCtx.fillStyle = colors.flake;
        puffs = puffs.filter((p) => {
          p.y -= scrolled;
          const y0 = p.y;
          p.vx *= Math.exp(-dt * 1.4);
          p.vy = Math.min(230, p.vy + 420 * dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > h + 8) return false;
          if (p.vy > 0) {
            for (const s of seen) {
              if (p.x < s.left || p.x > s.right) continue;
              const { x, top } = surface(s, p.x);
              if (p.y >= top && y0 <= top + 3) {
                pile(s.l, x, p.r * 0.45, 7);
                return false;
              }
            }
          }
          frontCtx.beginPath();
          frontCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          frontCtx.fill();
          return true;
        });
        frontUsed = puffs.length > 0;
      }

      for (const s of seen) if (s.l.dirty) draw(s.l, dpr, colors);
    };
    if (on && !still) {
      frame = requestAnimationFrame(tick);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("click", onClick);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(scan);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frontCtx.clearRect(0, 0, front.width, front.height);
    };
  }, [on]);

  return (
    <>
      <canvas ref={canvasRef} className="snow-sky" aria-hidden="true" />
      <canvas ref={frontRef} className="snow-sky snow-front" aria-hidden="true" />
    </>
  );
}
