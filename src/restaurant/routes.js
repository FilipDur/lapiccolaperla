export const restaurantRoutes = Object.freeze({
  home: "", menu: "menu", daily: "denni-menu", special: "specialni-menu", newYear: "silvestr",
  about: "o-nas", gallery: "galerie", contact: "kontakt", privacy: "ochrana-soukromi"
});

const hashPages = {
  "daily-menu": "daily", "special-menu": "special", reservation: "contact",
  about: "about", gallery: "gallery", menu: "menu", contact: "contact",
  hero: "home", onas: "about", galerie: "gallery", kontakt: "contact", rezervace: "contact"
};

export function legacyHashPage(hash) {
  const key = String(hash).replace(/^#/, "");
  return Object.hasOwn(hashPages, key) ? hashPages[key] : undefined;
}

const legacySlugs = {
  "novorocni-menu": "silvestr",
  "copy-of-home": "menu", gallery: "galerie", "specialni-nabidka": "specialni-menu",
  about: "o-nas", contact: "kontakt", specials: "specialni-menu",
  restaurant: "o-nas", ristorante: "o-nas", galleria: "galerie", contatti: "kontakt", specialita: "specialni-menu",
  rezervace: "kontakt", reservation: "kontakt", prenotazioni: "kontakt",
  // Old site URL that Search Console still reports as a 404.
  home: ""
};

// These former standalone pages now have a specific section in a longer document.
const legacySections = {
  "vinný-lístek": { page: "menu", hash: "#r-category-wine" },
  "vinny-listek": { page: "menu", hash: "#r-category-wine" },
  team: { page: "about", hash: "#team" }
};

export function translatedSectionHash(current, next, hash, menuCategories = []) {
  if (current.page !== next.page || current.language === next.language) return "";
  if (current.page === "about" && hash === legacySections.team.hash) return hash;
  if (current.page === "menu" && menuCategories.some(({ id }) => hash === `#r-category-${id}`)) return hash;
  return "";
}

/** Resolve public URLs without browser globals; daily offers are Czech only. */
export function parseRoute(pathname = "/", hash = "", defaultLanguage = "cs") {
  let value = String(pathname || "/");
  if (/^https?:\/\//i.test(value)) {
    const url = new URL(value);
    value = url.pathname;
    hash = hash || url.hash;
  }
  const hashIndex = value.indexOf("#");
  if (hashIndex !== -1) {
    hash = hash || value.slice(hashIndex);
    value = value.slice(0, hashIndex);
  }
  value = value.split("?")[0];
  try { value = decodeURIComponent(value).normalize("NFC"); } catch { return { page: "notFound", language: "cs" }; }
  const clean = value.replace(/^\/+|\/+$/g, "");
  const legacy = /^(?:index-)?(en|it|de)(?:\.html)?$/.exec(clean);
  let language = legacy?.[1] || defaultLanguage;
  const parts = clean.split("/").filter(Boolean);
  if (["en", "it", "de", "cs"].includes(parts[0])) language = parts.shift();
  // Only the historic Czech menu used the country code instead of the language.
  if (/^cz\/menu(?:\.html)?$/.test(clean)) return { page: "menu", language: "cs" };
  let slug = legacy ? "" : parts.join("/");
  if (slug === "index.html" || slug === "index") slug = "";
  if (slug === ".html") return { page: "notFound", language };
  slug = slug.replace(/\.html$/, "");
  if (Object.hasOwn(legacySections, slug)) return { ...legacySections[slug], language };
  if (Object.hasOwn(legacySlugs, slug)) slug = legacySlugs[slug];
  let page = Object.entries(restaurantRoutes).find(([, path]) => path === slug)?.[0] || "notFound";
  const alias = legacyHashPage(hash);
  if (alias && page !== "notFound") page = alias;
  if (page === "daily") language = "cs";
  return { page, language };
}

export function routeHref(page = "home", language = "cs") {
  const code = ["en", "it", "de"].includes(language) && page !== "daily" ? language : "cs";
  const slug = restaurantRoutes[page] ?? "";
  const prefix = code === "cs" ? "" : `/${code}`;
  return `${prefix}/${slug}`.replace(/\/$/, "") || "/";
}
