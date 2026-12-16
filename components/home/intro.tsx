"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { companies, companyOrder, type CompanyKey } from "./data";

const CARD_WIDTH = 290;
const OPEN_DELAY = 300;
const CLOSE_DELAY = 150;

type CardState = {
  index: number;
  open: boolean;
  settled: boolean;
  top: number;
  left: number;
  height: number;
};

/**
 * The intro paragraphs. Hovering a company name opens one shared preview card that
 * glides between names, like temitopeagboola.com: the card moves and resizes, and its
 * content cross-fades with a 12px slide in the direction you moved.
 */
export function Intro() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const [card, setCard] = useState<CardState>({ index: 0, open: false, settled: false, top: 0, left: 0, height: 0 });

  useEffect(
    () => () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    []
  );

  const place = (index: number, trigger: HTMLElement) => {
    const wrap = wrapRef.current;
    if (!wrap) return null;
    const box = wrap.getBoundingClientRect();
    const r = trigger.getBoundingClientRect();
    const left = Math.max(0, Math.min(box.width - CARD_WIDTH, r.left - box.left + r.width / 2 - CARD_WIDTH / 2));
    const panel = panelRefs.current[index];
    return { index, top: r.bottom - box.top + 10, left, height: panel ? panel.offsetHeight + 2 : 0 };
  };

  const enter = (key: CompanyKey, trigger: HTMLElement) => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    const index = companyOrder.indexOf(key);
    if (card.open) {
      const next = place(index, trigger);
      if (next) setCard((c) => ({ ...c, ...next, settled: true }));
      return;
    }
    openTimer.current = window.setTimeout(() => {
      const next = place(index, trigger);
      if (next) setCard((c) => ({ ...c, ...next, open: true, settled: false }));
    }, OPEN_DELAY);
  };

  const leave = () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setCard((c) => ({ ...c, open: false, settled: false })), CLOSE_DELAY);
  };

  const keep = () => window.clearTimeout(closeTimer.current);

  // A plain function, not a component, so names are not remounted when the card state changes.
  const co = (id: CompanyKey) => {
    const c = companies[id];
    return (
      <span
        key={id}
        className="co-wrap"
        onMouseEnter={(e) => enter(id, e.currentTarget)}
        onMouseLeave={leave}
        onFocus={(e) => enter(id, e.currentTarget)}
        onBlur={leave}
      >
        <a className="co" href={c.url} target="_blank" rel="noopener noreferrer">
          <span className="co-mark" aria-hidden="true">
            <Image src={c.icon} alt="" width={18} height={18} />
          </span>
          {c.name}
        </a>
      </span>
    );
  };

  const list = (ids: CompanyKey[]): ReactNode[] =>
    ids.flatMap((id, k) => [
      co(id),
      k === ids.length - 1 ? "." : k === ids.length - 2 ? " & " : ", ",
    ]);

  return (
    <div
      ref={wrapRef}
      className="h-enter"
      style={{ ["--i" as string]: 1, position: "relative", zIndex: 2, color: "var(--h-muted)", display: "flex", flexDirection: "column", gap: 20, marginTop: 24 }}
    >
      <p style={{ margin: 0 }}>
        Currently designing the ecosystem for social impact at {co("bayana")}.
      </p>
      <p style={{ margin: 0 }}>
        I care about the little things that make a product feel like a product. I design complex products that make
        complicated things feel simple.
      </p>
      <p style={{ margin: 0 }}>
        Worked across fintech, B2B SaaS &amp; operational platforms with{" "}
        {list(["remita", "daash", "coldstone", "gosource", "lovebox"])}
      </p>
      <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        Open to full-time, contract &amp; freelance work{" "}
        <span className="badge" style={{ color: "var(--h-available)" }}>
          Available
        </span>
      </p>

      <div
        className="hc"
        aria-hidden="true"
        data-settled={card.settled || undefined}
        onMouseEnter={keep}
        onMouseLeave={leave}
        style={{
          top: card.top,
          left: card.left,
          height: card.height,
          opacity: card.open ? 1 : 0,
          pointerEvents: card.open ? "auto" : "none",
        }}
      >
        <div style={{ position: "relative", height: "100%" }}>
          {companyOrder.map((id, k) => {
            const c = companies[id];
            const current = k === card.index;
            return (
              <div
                key={id}
                ref={(el) => {
                  panelRefs.current[k] = el;
                }}
                className="hc-panel"
                style={{ opacity: current ? 1 : 0, translate: current ? "0px" : k < card.index ? "-12px" : "12px" }}
              >
                <div className="hc-img">
                  <Image src={c.preview} alt="" fill sizes="290px" style={{ objectFit: "cover", objectPosition: "top" }} />
                </div>
                <div className="hc-body">
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                    <span style={{ fontWeight: 500, color: "var(--h-fg)" }}>{c.name}</span>
                    <span style={{ color: "var(--h-faint)", fontVariantNumeric: "tabular-nums" }}>{c.year}</span>
                  </div>
                  <span style={{ color: "var(--h-muted)" }}>{c.role}</span>
                  <span style={{ color: "var(--h-muted)", textWrap: "pretty" }}>{c.about}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
