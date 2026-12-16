"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { experience, shotColumns, shots } from "./data";
import { Figures } from "./figures";

type Tab = "experience" | "shots";

/** Work experience and UI shots, behind two tabs with a sliding underline. */
export function MoreTabs() {
  const [tab, setTab] = useState<Tab>("experience");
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
        {tabButton("experience", "Work experience")}
        {tabButton("shots", "UI shots")}
        <span
          className="tab-ind"
          aria-hidden="true"
          style={{ width: indicator.w, transform: `translateX(${indicator.x}px)` }}
        />
      </div>

      {tab === "experience" ? <ExperienceList /> : <ShotsGrid />}
    </section>
  );
}

function ExperienceList() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <ul
      id="panel-experience"
      role="tabpanel"
      aria-labelledby="tab-experience"
      style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 }}
    >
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
            <div className="xp" data-open={isOpen || undefined}>
              <button
                className="xp-btn"
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : k)}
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
      <div id="panel-shots" role="tabpanel" aria-labelledby="tab-shots" className="grid-shots">
        {shotColumns.map((column, c) => (
          <div key={c} className="shot-col">
            {column.map(([j, ratio]) => (
              <button
                key={j}
                type="button"
                className="shot-btn"
                onClick={() => setActive(j)}
                aria-label={`Open UI exploration ${j + 1}`}
                style={{ aspectRatio: ratio }}
              >
                <Image
                  src={shots[j].src}
                  alt=""
                  fill
                  sizes="(max-width: 600px) 34vw, 190px"
                  style={{ objectFit: "cover" }}
                />
              </button>
            ))}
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
