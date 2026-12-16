"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { optimizedImageUrl } from "@/lib/optimized-image";
import { carouselProjects, type CarouselProject } from "./data";
import { Figures } from "./figures";

const AUTOPLAY_MS = 4000;
const CARD_SIZES = "(max-width: 600px) 80vw, 480px";

/**
 * Full-width carousel: the active card sits in the text column with its neighbours
 * visible on both sides. It loops forever by rendering the list three times and jumping
 * back to the middle copy whenever scrolling settles on one of the outer copies.
 */
export function ProjectCarousel() {
  const n = carouselProjects.length;
  const loop = [...carouselProjects, ...carouselProjects, ...carouselProjects];
  const trackRef = useRef<HTMLUListElement>(null);
  const [pos, setPos] = useState(n);
  const posRef = useRef(n);
  const paused = useRef(false);
  const lastMove = useRef(0);
  const settleTimer = useRef<number | undefined>(undefined);

  const slides = () => Array.from(trackRef.current?.querySelectorAll<HTMLLIElement>(":scope > li") ?? []);

  const goTo = useCallback((i: number, instant = false) => {
    const track = trackRef.current;
    const li = track?.querySelectorAll<HTMLLIElement>(":scope > li")[i];
    if (!track || !li) return;
    if (!instant) lastMove.current = Date.now();
    track.scrollTo({
      left: li.offsetLeft - (track.clientWidth - li.offsetWidth) / 2,
      behavior: instant ? "instant" : "smooth",
    });
    if (instant) {
      posRef.current = i;
      setPos(i);
    }
  }, []);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    slides().forEach((li, i) => {
      const d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    if (best !== posRef.current) {
      posRef.current = best;
      setPos(best);
    }
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      if (best < n || best >= 2 * n) goTo((best % n) + n, true);
    }, 160);
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => goTo(n, true));
    lastMove.current = Date.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = reduce
      ? undefined
      : window.setInterval(() => {
          if (paused.current || document.hidden || Date.now() - lastMove.current < AUTOPLAY_MS) return;
          goTo(posRef.current + 1);
        }, 250);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
      window.clearTimeout(settleTimer.current);
    };
  }, [goTo, n]);

  const pause = () => {
    paused.current = true;
  };
  const resume = () => {
    paused.current = false;
    lastMove.current = Date.now();
  };

  return (
    <section
      className="h-enter"
      aria-label="Work"
      aria-roledescription="carousel"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      style={{ ["--i" as string]: 2, marginTop: 64, width: "100vw", marginLeft: "calc(50% - 50vw)" }}
    >
      <ul
        ref={trackRef}
        className="track"
        onScroll={onScroll}
        style={{
          position: "relative",
          listStyle: "none",
          margin: 0,
          padding: "0 calc((100vw - var(--h-slide)) / 2)",
          display: "flex",
          gap: "var(--h-slide-gap)",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          scrollBehavior: "smooth",
          overscrollBehaviorX: "contain",
        }}
      >
        {loop.map((p, k) => {
          const copy = k < n || k >= 2 * n;
          const active = k === pos;
          return (
            <li
              key={k}
              className="slide"
              aria-label={`${(k % n) + 1} of ${n}`}
              aria-hidden={copy || undefined}
              style={{
                flex: "0 0 var(--h-slide)",
                minWidth: 0,
                scrollSnapAlign: "center",
                opacity: active ? 1 : 0.45,
                transform: `scale(${active ? 1 : 0.94})`,
              }}
            >
              <Card
                project={p}
                tabIndex={copy ? -1 : 0}
                eager={k >= n && k < 2 * n && Math.abs(k - pos) <= 1}
                onClick={(e) => {
                  if (k !== posRef.current) {
                    e.preventDefault();
                    goTo(k);
                  }
                }}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Card({
  project: p,
  tabIndex,
  eager,
  onClick,
}: {
  project: CarouselProject;
  tabIndex: number;
  eager: boolean;
  onClick: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const body = (
    <>
      <div className="square">
        {p.video ? (
          <video
            className="square-media"
            src={p.video}
            poster={optimizedImageUrl(p.image, 1080)}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={`${p.name} product preview`}
            ref={(el) => {
              if (el) el.muted = true;
            }}
          />
        ) : (
          <Image
            className="square-media"
            src={p.image}
            alt={`${p.name} product screen`}
            width={1408}
            height={784}
            sizes={CARD_SIZES}
            loading={eager ? "eager" : "lazy"}
          />
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 500 }}>{p.name}</span>
          {p.badge && (
            <span className="badge" style={{ color: "var(--h-muted2)" }}>
              {p.badge}
            </span>
          )}
        </div>
        <span style={{ color: "var(--h-muted2)" }}>
          <Figures text={p.text} />
        </span>
      </div>
    </>
  );

  return p.external ? (
    <a className="card" href={p.href} target="_blank" rel="noopener noreferrer" tabIndex={tabIndex} onClick={onClick}>
      {body}
    </a>
  ) : (
    <Link className="card" href={p.href} transitionTypes={["nav-forward"]} tabIndex={tabIndex} onClick={onClick}>
      {body}
    </Link>
  );
}
