import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { Geist } from "next/font/google";
import "./globals.css";
import { themeInitScript } from "@/components/home/theme-script";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Daniel Osonuga — Product Designer",
  description:
    "I care about the little things that make a product feel like a product.",
  openGraph: {
    title: "Daniel Osonuga — Product Designer",
    description:
      "I care about the little things that make a product feel like a product.",
    type: "website",
    siteName: "Daniel Osonuga",
  },
  twitter: {
    card: "summary_large_image",
    title: "Daniel Osonuga — Product Designer",
    description:
      "I care about the little things that make a product feel like a product.",
    creator: "@danosonuga",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Sets light or dark before first paint so the home page never flashes the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <Analytics />
        <Script id="cal-embed" strategy="lazyOnload">{`
          (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if(typeof namespace === "string"){cal.ns[namespace] = cal.ns[namespace] || api;p(cal.ns[namespace], ar);p(cal, ["initNamespace", namespace]);} else p(cal, ar); return;} p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
          Cal("init", "intro-call", {origin:"https://app.cal.com"});
          Cal.config = Cal.config || {};
          Cal.config.forwardQueryParams = true;
          Cal.ns["intro-call"]("ui", {"hideEventTypeDetails":false,"layout":"month_view"});
        `}</Script>
      </body>
    </html>
  );
}
