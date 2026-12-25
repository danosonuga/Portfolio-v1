"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { experience, shots } from "./data";
import { SnowLedge } from "./christmas/snow-ledge";
import { Figures } from "./figures";

type Tab = "experience" | "shots";

/** UI shots and work experience, behind two tabs with a sliding underline. */
export function MoreTabs() {
  const [tab, setTab] = useState<Tab>("shots");
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ experience: null, shots: null });
  const [indicator, setIndicator] = useState({ x: 0, w: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = tabRefs.current[tab];
      if (el) setIndicator({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [tab]);

  const tabButton = (id: Tab, label: string) => (
    <button
      ref={(el) => {
        tabRefs.current[id] = el;
      }}
      id={`tab-${id}`}
      className="tab"
      role="tab"
      type="button"
      aria-selected={tab === id}
      aria-controls={`panel-${id}`}
      onClick={() => setTab(id)}
    >
      {label}
    </button>
  );

  return (
    <section className="h-enter home-more" style={{ ["--i" as string]: 3, marginTop: 72 }} aria-label="More">
      <div role="tablist" style={{ position: "relative", display: "flex", gap: 22, marginBottom: 12 }}>
        {tabButton("shots", "UI shots")}
        {tabButton("experience", "Work experience")}
        <span
          className="tab-ind"
          aria-hidden="true"
          style={{ width: indicator.w, transform: `translateX(${indicator.x}px)` }}
        />
      </div>

      {tab === "shots" ? <ShotsGrid /> : <ExperienceList />}
    </section>
  );
}

type Glide = { index: number | null; shown: boolean; moving: boolean; top: number; left: number; width: number; height: number };

/**
 * One shared hover highlight sits behind the rows. It fades in on the first row
 * you hover, then glides (moves and resizes) to each row you move to, and fades
 * out when the pointer leaves the list.
 */
function ExperienceList() {
  const [open, setOpen] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [glide, setGlide] = useState<Glide>({ index: null, shown: false, moving: false, top: 0, left: 0, width: 0, height: 0 });

  const boxOf = (index: number) => {
    const row = rowRefs.current[index];
    const list = listRef.current;
    if (!row || !list) return null;
    const r = row.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    return { top: r.top - l.top, left: r.left - l.left, width: r.width, height: r.height };
  };

  const hover = (index: number) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const box = boxOf(index);
    if (!box) return;
    // Glide only when it is already showing; otherwise appear in place.
    setGlide((g) => ({ ...box, index, shown: true, moving: g.shown }));
  };

  // Opening or closing a row changes the heights: once it has rendered, move the
  // highlight to where the hovered row now sits.
  const toggle = (index: number) => {
    setOpen((o) => (o === index ? null : index));
    requestAnimationFrame(() =>
      setGlide((g) => {
        const box = g.index === null ? null : boxOf(g.index);
        return box ? { ...g, ...box } : g;
      })
    );
  };

  return (
    <ul
      ref={listRef}
      id="panel-experience"
      role="tabpanel"
      aria-labelledby="tab-experience"
      onMouseLeave={() => setGlide((g) => ({ ...g, index: null, shown: false, moving: false }))}
      style={{ position: "relative", listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 }}
    >
      <li
        className="xp-glide"
        aria-hidden="true"
        data-moving={glide.moving || undefined}
        style={{ top: glide.top, left: glide.left, width: glide.width, height: glide.height, opacity: glide.shown ? 1 : 0 }}
      />
      {experience.map((e, k) => {
        const firstOfYear = k === 0 || experience[k - 1].year !== e.year;
        const isOpen = open === k;
        return (
          <li key={e.company} className="xp-row" style={{ marginTop: firstOfYear && k > 0 ? 20 : 0 }}>
            <span
              style={{
                paddingTop: 10,
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--h-muted2)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {firstOfYear ? e.year : ""}
            </span>
            <div
              ref={(el) => {
                rowRefs.current[k] = el;
              }}
              className="xp"
              data-open={isOpen || undefined}
              onMouseEnter={() => hover(k)}
            >
              <button
                className="xp-btn"
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(k)}
              >
                <span style={{ fontWeight: 500, color: "var(--h-fg)", whiteSpace: "nowrap" }}>{e.company}</span>
                <span style={{ color: "var(--h-muted)", flex: "1 1 auto", minWidth: 0 }}>{e.sub}</span>
              </button>
              {isOpen && (
                <div style={{ padding: "0 12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: "20px", color: "var(--h-muted2)" }}>
                    {e.dates}
                    {e.metric && (
                      <>
                        {" · "}
                        <Figures text={e.metric} />
                      </>
                    )}
                  </p>
                  <ul
                    style={{
                      listStyle: "none",
                      margin: 0,
                      padding: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                      color: "var(--h-muted)",
                    }}
                  >
                    {e.points.map((pt) => (
                      <li key={pt}>
                        <Figures text={pt} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ShotsGrid() {
  const [active, setActive] = useState<number | null>(null);
  const count = shots.length;
  const step = (d: number) => setActive((i) => (i === null ? i : (i + d + count) % count));

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // step only uses the setter, so it does not need to be a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active === null]);

  const shot = active === null ? null : shots[active];

  return (
    <>
      {/* One shot per row, full width and uncropped, so each screen is seen whole. */}
      <div id="panel-shots" role="tabpanel" aria-labelledby="tab-shots" className="shots-list">
        {shots.map((s, j) => (
          <div key={s.src} className="snow-on">
            <SnowLedge max={14} />
            <button
              type="button"
              className="shot-btn"
              onClick={() => setActive(j)}
              aria-label={`Open UI exploration ${j + 1}`}
            >
              <Image
                src={s.src}
                alt={`UI exploration ${j + 1}`}
                width={s.width}
                height={s.height}
                sizes="(max-width: 600px) 100vw, 560px"
                style={{ display: "block", width: "100%", height: "auto" }}
              />
            </button>
          </div>
        ))}
      </div>

      {shot && active !== null && (
        <div
          className="lb"
          role="dialog"
          aria-modal="true"
          aria-label={`UI exploration ${active + 1}`}
          onClick={() => setActive(null)}
        >
          <Image
            key={shot.src}
            className="lb-img"
            src={shot.src}
            alt={`UI exploration ${active + 1}`}
            width={shot.width}
            height={shot.height}
            sizes="(max-width: 1000px) 100vw, 960px"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
          />
          <div className="lb-bar" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="lb-btn" onClick={() => step(-1)} aria-label="Previous shot">
              ←
            </button>
            <span
              style={{ fontVariantNumeric: "tabular-nums", color: "var(--h-muted2)", minWidth: 48, textAlign: "center" }}
            >
              {active + 1} / {count}
            </span>
            <button type="button" className="lb-btn" onClick={() => step(1)} aria-label="Next shot" autoFocus>
              →
            </button>
          </div>
        </div>
      )}
    </>
  );
}
