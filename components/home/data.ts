export type Company = {
  name: string;
  url: string;
  icon: string;
  preview: string;
  year: string;
  role: string;
  about: string;
};

/** Companies named in the intro. Each one gets a hover card. */
export const companies: Record<string, Company> = {
  remita: {
    name: "Remita",
    url: "https://www.remita.net/",
    icon: "/Remita app icon.png",
    preview: "/Remita image preview.png",
    year: "2023",
    role: "Product Designer",
    about: "Payments ecosystem for merchants, agencies and corporates.",
  },
  daash: {
    name: "Daash",
    url: "https://daashapp.co/",
    icon: "/Daash app icon.png",
    preview: "/Daash image preview.png",
    year: "2025",
    role: "Product Designer · IPC Africa",
    about: "Operations platform for restaurants — POS, orders, inventory and online stores.",
  },
  coldstone: {
    name: "Coldstone",
    url: "https://coldstonecreamery.ng/",
    icon: "/Coldstone app icon.png",
    preview: "/Coldstone image preview.png",
    year: "2025",
    role: "Product Designer",
    about: "Digital ordering, launched in Nigeria and Kenya.",
  },
  bayana: {
    name: "Bayana",
    url: "https://www.joinbayana.com/",
    icon: "/Bayana app icon.png",
    preview: "/Bayana image preview.png",
    year: "Now",
    role: "Lead Product Designer",
    about: "The trusted ecosystem for social impact.",
  },
  gosource: {
    name: "GoSource",
    url: "https://gosource.app/",
    icon: "/GoSource app icon.png",
    preview: "/GoSource image preview.png",
    year: "2025",
    role: "Product Designer · IPC Africa",
    about: "B2B food procurement marketplace.",
  },
  lovebox: {
    name: "Lovebox",
    url: "https://lovebox.africa/",
    icon: "/Lovebox app icon.png",
    preview: "/Lovebox image preview.png",
    year: "2024",
    role: "Lead Product Designer",
    about: "Sharing cards and gifts made easy.",
  },
};

/** Order the hover card slides through, left to right on the page. */
export const companyOrder = ["bayana", "remita", "daash", "coldstone", "gosource", "lovebox"] as const;
export type CompanyKey = (typeof companyOrder)[number];

export type CarouselProject = {
  name: string;
  text: string;
  href: string;
  external?: boolean;
  image: string;
  video?: string;
  badge?: string;
};

export const carouselProjects: CarouselProject[] = [
  {
    name: "Remita",
    text: "Processed about ₦100 trillion in 2025.",
    href: "/work/remita",
    image: "/Remita image preview.png",
    badge: "Confidential",
  },
  {
    name: "Daash",
    text: "Powered ₦8.7B+ in transaction value.",
    href: "https://daashapp.co/",
    external: true,
    image: "/Daash image preview.png",
    video: "/Daash preview new.mp4",
  },
  {
    name: "Coldstone",
    text: "Launched the refreshed ordering site in 2+ countries.",
    href: "/work/cold-stone",
    image: "/Coldstone image preview.png",
    video: "/Coldstone video.mp4",
  },
  {
    name: "Bayana",
    text: "The trusted ecosystem for social impact.",
    href: "https://www.joinbayana.com/",
    external: true,
    image: "/Bayana image preview.png",
    video: "/Bayana video.mp4",
    badge: "Case study soon",
  },
  {
    name: "GoSource",
    text: "Grocery sourcing for businesses.",
    href: "/work/gosource",
    image: "/GoSource image preview.png",
    badge: "Confidential",
  },
  {
    name: "Lovebox",
    text: "15,000+ cards sent.",
    href: "https://lovebox.africa/",
    external: true,
    image: "/Lovebox image preview.png",
  },
];

export type Experience = {
  year: string;
  company: string;
  sub: string;
  dates: string;
  metric?: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    year: "Now",
    company: "Bayana",
    sub: "Social impact ecosystem",
    dates: "2025—Now",
    points: ["[What you did — add 2–3 points]"],
  },
  {
    year: "2025",
    company: "IPC Africa",
    sub: "Operations & procurement platforms",
    dates: "2024—25",
    metric: "₦8.8B+ order value · ₦500M+ procurement revenue",
    points: [
      "Sole Product Designer on a restaurant operations platform, joining while it was still being shaped — alongside the CTO, two engineers and a PM.",
      "Visited restaurants and spoke with their teams to understand daily workflows before designing anything.",
      "Designed one connected system across Sales, POS, Orders, Inventory, Online Store, Customers and Reports — now used by 800+ businesses and 50,000 customers.",
      "Designed the internal procurement, inventory and admin tools behind a B2B food marketplace, supporting about 5,000 orders in a year.",
    ],
  },
  {
    year: "2025",
    company: "Coldstone",
    sub: "Digital ordering",
    dates: "2024—25",
    metric: "₦150M+ in transactions",
    points: [
      "Designed the ordering experience in about two days, with a management demo on the third.",
      "With no brand guidelines available, visited a store to study the experience behind the brand.",
      "The direction was accepted without major changes and launched in Nigeria and Kenya.",
    ],
  },
  {
    year: "2024",
    company: "Lovebox",
    sub: "Cards and gifts",
    dates: "2024",
    metric: "15,000+ cards sent",
    points: ["[What you did — add 2–3 points]"],
  },
  {
    year: "2023",
    company: "Remita",
    sub: "Payments ecosystem",
    dates: "2023",
    metric: "₦100T+ processed",
    points: [
      "Contributed across merchant, agency and corporate products in an ecosystem that had evolved for almost two decades.",
      "Redesigned payment flows and dashboards for merchants, and tools for agents processing transactions.",
      "Worked on enterprise payment and reporting, and on shared component libraries for the design system.",
    ],
  },
];

const shot = (file: string, portrait = false) => ({
  src: `/images/Personal exploration/${file}`,
  width: portrait ? 1184 : 1972,
  height: 1480,
});

export const shots = [
  shot("Updated homescreen 1.png"),
  shot("image 6.png"),
  shot("image 7.png"),
  shot("image 8.png"),
  shot("image 9.png"),
  shot("image 10.png"),
  shot("image 11.png"),
  shot("image 12.png", true),
  shot("image 13.png", true),
  shot("image 14.png"),
];

/** Staggered columns: [shot index, tile aspect ratio]. Both columns add up to the same height. */
export const shotColumns: [number, string][][] = [
  [[0, "4 / 5"], [3, "4 / 3"], [6, "1 / 1"], [9, "4 / 5"]],
  [[1, "4 / 5"], [7, "2 / 3"], [4, "2 / 3"]],
  [[2, "2 / 3"], [8, "2 / 3"], [5, "4 / 5"]],
];
