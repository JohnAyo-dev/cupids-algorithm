import { useEffect } from "react";
import { useLocation } from "react-router-dom";

type Section = "home" | "dashboard" | "self" | "compatibility" | "journal" | "profile";
const ROUTES: Array<[string, Section, string]> = [
  ["/know-yourself", "self", "Know Yourself"], ["/compatibility", "compatibility", "Compatibility"],
  ["/journal", "journal", "Journal"], ["/profile", "profile", "Profile"],
  ["/dashboard", "dashboard", "Dashboard"], ["/insights", "self", "Insights"],
  ["/start", "home", "Get Started"], ["/sign-in", "home", "Sign In"], ["/", "home", "Cupid's Algorithm"],
];
function sectionFor(path: string): [Section, string] {
  const found = ROUTES.find(([route]) => route === "/" ? path === route : path === route || path.startsWith(`${route}/`));
  return found ? [found[1], found[2]] : ["home", "Cupid's Algorithm"];
}

function svgFor(section: Section) {
  const mark: Record<Section, string> = {
    home: `<path d="M32 50S12 37 12 24.5C12 16.5 18 12 24.5 12 28.5 12 31 14 32 17c1-3 3.5-5 7.5-5C46 12 52 16.5 52 24.5 52 37 32 50 32 50Z" fill="#6d1f2e"/>`,
    dashboard: `<path d="M16 17h13v13H16zM35 17h13v8H35zM35 31h13v16H35zM16 35h13v12H16z" rx="3" fill="#6d1f2e"/>`,
    self: `<path d="M32 11l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#8a4b5a"/><circle cx="48" cy="15" r="3" fill="#b97a80"/>`,
    compatibility: `<path d="M26 45S12 36 12 26c0-6 4-10 9-10 3 0 5 2 5 4 1-2 3-4 6-4 5 0 9 4 9 10 0 10-15 19-15 19Z" fill="#6d1f2e"/><path d="M40 49S29 42 29 34c0-5 3-8 7-8 2 0 4 1 4 3 1-2 2-3 5-3 4 0 7 3 7 8 0 8-12 15-12 15Z" fill="#b97a80"/>`,
    journal: `<path d="M18 13h25l7 7v31H18z" fill="#fff7a8" stroke="#a97535" stroke-width="3"/><path d="M24 28h19M24 35h19M24 42h13" stroke="#6d1f2e" stroke-width="2.5" stroke-linecap="round"/>`,
    profile: `<circle cx="32" cy="24" r="10" fill="#6d1f2e"/><path d="M14 52c0-10 8-16 18-16s18 6 18 16" fill="#b97a80"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#fbf6ef"/>${mark[section]}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function useDynamicFavicon() {
  const { pathname } = useLocation();
  useEffect(() => {
    const [section, title] = sectionFor(pathname);
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.type = "image/svg+xml";
    link.href = svgFor(section);
    document.title = title === "Cupid's Algorithm" ? title : `${title} · Cupid's Algorithm`;
  }, [pathname]);
}
