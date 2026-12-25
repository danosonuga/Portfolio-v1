import { ViewTransition } from "react";
import Image from "next/image";
import { Intro } from "@/components/home/intro";
import { ProjectCarousel } from "@/components/home/project-carousel";
import { MoreTabs } from "@/components/home/more-tabs";
import { ThemeToggle } from "@/components/home/theme-toggle";
import { CHRISTMAS } from "@/components/home/christmas/config";
import { Lights, SantaHat } from "@/components/home/christmas/decorations";
import { Snow } from "@/components/home/christmas/snow";
import { SnowLedge } from "@/components/home/christmas/snow-ledge";
import { SnowToggle } from "@/components/home/christmas/snow-toggle";
import "./home.css";
import "./christmas.css";

const socials = [
  { label: "X", href: "https://x.com/danosonuga" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/daniel-osonuga-197a48198" },
  { label: "Instagram", href: "https://www.instagram.com/danosonuga" },
  { label: "Email", href: "mailto:osonuga.daniel@gmail.com" },
];

export default function Home() {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      default="none"
    >
      <div className="home" data-christmas={CHRISTMAS || undefined}>
        {CHRISTMAS && <Lights />}
        <main className="home-col">
          <header className="h-enter" style={{ ["--i" as string]: 0, display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="santa-wrap">
              <Image
                src="/profile pic.png"
                alt="Daniel Osonuga"
                width={36}
                height={36}
                priority
                style={{ display: "block", borderRadius: "50%", objectFit: "cover" }}
              />
              {CHRISTMAS && <SantaHat />}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 15, lineHeight: "22px", fontWeight: 500 }}>Daniel Osonuga</h1>
                <p style={{ margin: 0, lineHeight: "22px", color: "var(--h-muted)" }}>Product Designer</p>
              </div>
              <div style={{ display: "flex" }}>
                {CHRISTMAS && <SnowToggle />}
                <ThemeToggle />
              </div>
            </div>
          </header>

          <Intro />
          <ProjectCarousel />
          <MoreTabs />

          <footer
            className="h-enter home-footer"
            style={{
              ["--i" as string]: 4,
              marginTop: 96,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px 24px",
              flexWrap: "wrap",
              color: "var(--h-muted2)",
              fontSize: 13,
              lineHeight: "20px",
            }}
          >
            <span>© Daniel Osonuga</span>
            <p style={{ margin: 0, display: "flex", gap: 10, flexWrap: "wrap" }}>
              Find me on
              {socials.map((s) => (
                <a
                  key={s.label}
                  className="h-link"
                  href={s.href}
                  {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {s.label}
                </a>
              ))}
            </p>
          </footer>
        </main>
        <SnowLedge ground max={54} />
        {CHRISTMAS && <Snow />}
      </div>
    </ViewTransition>
  );
}
