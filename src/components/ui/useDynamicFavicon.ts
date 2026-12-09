import { useEffect } from "react";
import { useLocation } from "react-router-dom";

type Fav = { bg: string; accent: string; shape: "heart" | "spark" | "scale" | "note" | "dot"; title: string };

const FAVS: Record<string, Fav> = {
  "/": { bg: "#fbf6ef", accent: "#6d1f2e", shape: "heart", title: "Cupid's Algorithm" },
  "/start": { bg: "#fbf6ef", accent: "#b97a80", shape: "heart", title: "Get started · Cupid's Algorithm" },
  "/dashboard": { bg: "#fbf6ef", accent: "#6d1f2e", shape: "heart", title: "Dashboard · Cupid's Algorithm" },
  "/know-yourself": { bg: "#f6efe7", accent: "#8a4b5a", shape: "spark", title: "Know Yourself · Cupid's Algorithm" },
  "/compatibility": { bg: "#fbf3f2", accent: "#6d1f2e", shape: "scale", title: "Compatibility · Cupid's Algorithm" },
  "/journal": { bg: "#fff9d6", accent: "#c48a3a", shape: "note", title: "Journal · Cupid's Algorithm" },
  "/insights": { bg: "#f3eef8", accent: "#6d4c7a", shape: "spark", title: "Insights · Cupid's Algorithm" },
  "/profile": { bg: "#f1f4f6", accent: "#5b4a52", shape: "dot", title: "Profile · Cupid's Algorithm" },
  "/sign-in": { bg: "#fbf6ef", accent: "#6d1f2e", shape: "heart", title: "Sign in · Cupid's Algorithm" },
};

function pick(path: string): Fav {
  const key = Object.keys(FAVS).sort((a, b) => b.length - a.length).find((k) => path === k || path.startsWith(k + "/"));
  return FAVS[key ?? "/"];
}

function svgFor(f: Fav) {
  const inner: Record<Fav["shape"], string> = {
    heart: `<path d='M32 50C32 50 12 37 12 24.5C12 16.5 18 12 24.5 12C28.5 12 31 14 32 17C33 14 35.5 12 39.5 12C46 12 52 16.5 52 24.5C52 37 32 50 32 50Z' fill='${f.accent}'/><circle cx='24' cy='24' r='3' fill='#fff' fill-opacity='.55'/>`,
    spark: `<path d='M32 12l4.5 11 11.5 4.5-11.5 4.5L32 43l-4.5-11L16 27.5 27.5 23 32 12z' fill='${f.accent}'/><circle cx='43' cy='18' r='3' fill='${f.accent}' fill-opacity='.55'/>`,
    scale: `<path d='M20 20h24' stroke='${f.accent}' stroke-width='3' stroke-linecap='round'/><path d='M32 20v24' stroke='${f.accent}' stroke-width='3' stroke-linecap='round'/><path d='M24 44h16' stroke='${f.accent}' stroke-width='3' stroke-linecap='round'/><path d='M20 20l-6 10a6 6 0 0012 0l-6-10zM44 20l-6 10a6 6 0 0012 0l-6-10z' fill='${f.accent}' fill-opacity='.9'/>`,
    note: `<rect x='16' y='14' width='32' height='36' rx='3' fill='${f.accent}' fill-opacity='.18' stroke='${f.accent}' stroke-width='2.5'/><path d='M22 24h20M22 31h16M22 38h12' stroke='${f.accent}' stroke-width='2.5' stroke-linecap='round'/><path d='M40 14l8 8h-6a2 2 0 01-2-2v-6z' fill='${f.accent}' fill-opacity='.35'/>`,
    dot: `<circle cx='32' cy='26' r='9' fill='${f.accent}'/><path d='M18 50c0-7.2 6.3-12 14-12s14 4.8 14 12' fill='${f.accent}' fill-opacity='.85'/>`,
  };
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='${f.bg}'/>${inner[f.shape]}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function useDynamicFavicon() {
  const { pathname } = useLocation();
  useEffect(() => {
    const fav = pick(pathname);
    const href = svgFor(fav);
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.type = "image/svg+xml";
    link.href = href;
    document.title = fav.title;
  }, [pathname]);
}
