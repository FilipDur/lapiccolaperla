import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Wine } from "lucide-react";
import { routeHref } from "./routes.js";
import { newYearCopy, newYearDate } from "./newYearCopy.js";
import "./restaurant-menu.css";

const text = {
  cs: { title: ["Na co máte", "dnes chuť?"], intro: "Od prvního sousta až po poslední espresso. Objevte naši Itálii, talíř po talíři.", browse: "Vybrat si z menu", lunch: "Dnes na oběd", lunchText: "Všední dny · 11:00–14:30", special: "Speciální menu", specialText: "Něco navíc ke stálému menu", offers: "Naše nabídky", categories: "Kategorie jídelního lístku", allSpecial: "Celá speciální nabídka", specialReady: "Aktuálně v nabídce", specialEmpty: "Další speciální nabídku připravujeme.", specialLoading: "Načítáme speciální nabídku…", specialError: "Nabídku se nepodařilo načíst. Podrobnosti najdete zde.", open: "Prohlédnout", wine: "Ke každému soustu dobrá sklenka.", pasta: "Vidličku do ruky. A buon appetito.", pizza: "Ještě jeden kousek?", dessert: "Na sladkou tečku je vždycky místo.", menu: "Jídelní lístek" },
  en: { title: ["What are you", "craving today?"], intro: "From the first bite to the last espresso. Discover our Italy, one plate at a time.", browse: "Explore the menu", lunch: "Join us for lunch", lunchText: "Weekdays · 11:00–14:30 · Czech menu", special: "Special menu", specialText: "Something extra alongside our classics", offers: "Our menus", categories: "Menu categories", allSpecial: "Explore all specials", specialReady: "On the menu now", specialEmpty: "Our next special menu is on its way.", specialLoading: "Loading the special menu…", specialError: "We could not load the specials. Find details here.", open: "Explore", wine: "A good glass with every bite.", pasta: "Pick up your fork. Buon appetito.", pizza: "One more slice?", dessert: "There is always room for something sweet.", menu: "Our menu" },
  it: { title: ["Di cosa avete", "voglia oggi?"], intro: "Dal primo boccone all’ultimo espresso. Scoprite la nostra Italia, un piatto alla volta.", browse: "Scopri il menù", lunch: "A pranzo da noi", lunchText: "Giorni feriali · 11:00–14:30 · Menù in ceco", special: "Menù speciale", specialText: "Qualcosa in più accanto ai nostri classici", offers: "I nostri menù", categories: "Categorie del menù", allSpecial: "Tutte le specialità", specialReady: "Oggi nel menù", specialEmpty: "Stiamo preparando il prossimo menù speciale.", specialLoading: "Caricamento del menù speciale…", specialError: "Impossibile caricare le specialità. Trovate i dettagli qui.", open: "Scopri", wine: "Un buon calice con ogni boccone.", pasta: "Forchetta alla mano. Buon appetito.", pizza: "Ancora una fetta?", dessert: "C’è sempre spazio per un dolce.", menu: "Il menù" },
  de: { title: ["Worauf haben Sie", "heute Lust?"], intro: "Vom ersten Bissen bis zum letzten Espresso. Entdecken Sie unser Italien, Teller für Teller.", browse: "Speisekarte entdecken", lunch: "Mittagessen bei uns", lunchText: "Werktags · 11:00–14:30 · Karte auf Tschechisch", special: "Spezialitäten", specialText: "Etwas mehr zu unseren Klassikern", offers: "Unsere Karten", categories: "Kategorien der Speisekarte", allSpecial: "Alle Spezialitäten", specialReady: "Jetzt auf der Karte", specialEmpty: "Unsere nächsten Spezialitäten sind in Vorbereitung.", specialLoading: "Spezialitäten werden geladen…", specialError: "Die Spezialitäten konnten nicht geladen werden. Details finden Sie hier.", open: "Ansehen", wine: "Zu jedem Bissen ein gutes Glas.", pasta: "Gabel in die Hand. Buon appetito.", pizza: "Noch ein Stück?", dessert: "Für etwas Süßes ist immer Platz.", menu: "Speisekarte" },
};

const menuVisuals = {
  soups: { name: "Zuppa di pesce", src: "/images/menu-2026-soup-cutout-v2.webp" },
  salads: { name: "Insalata Caprese", src: "/images/menu-2026-caprese-v1.webp" },
  starters: { name: "Burrata con rucola e pomodorini", src: "/images/menu-2026-burrata-v1.webp" },
  pasta: { name: "Spaghetti alla carbonara", src: "/images/menu-2026-carbonara-v1.webp" },
  pizza: { name: "Bufalina", src: "/images/menu-2026-bufalina-v1.webp" },
  meat: { name: "Tagliata di manzo", src: "/images/menu-2026-tagliata-cutout-v2.webp" },
  seafood: { name: "Calmaretti alla griglia", src: "/images/menu-2026-calamari-cutout-v2.webp" },
  sides: { name: "Focaccia", src: "/images/menu-2026-focaccia-v2.webp" },
  desserts: { name: "Tiramisu", src: "/images/menu-2026-tiramisu-v1.webp" },
  drinks: { name: "Espresso", src: "/images/menu-2026-espresso-v1.webp" },
  wine: { name: "Primitivo Manduria Cantolio", src: "/images/menu-2026-mandonion-v2.webp" },
  spirits: { name: "Grappa la Bianca", src: "/images/menu-2026-grappa-v1.webp" },
};
// Seasonal link from the menu to the New Year's Eve page until the evening has passed.
const newYearOpen = () => Date.now() <= Date.parse(`${newYearDate}T23:59:59+01:00`);
const imageLabels = { cs: "Ilustrační fotografie", en: "Illustrative photograph", it: "Fotografia illustrativa", de: "Beispielfoto" };

const localItem = (item, language) => language === "cs" ? item : item.translations?.[language] || (language === "de" && item.translations?.en) || item;
const price = (value, language) => language === "cs" ? value : String(value || "").replace(/Kč/gi, "CZK");
const offerName = (item, language) => {
  const name = localItem(item, language).name || "";
  const locale = language === "cs" ? "cs-CZ" : language;
  return name === name.toLocaleUpperCase(locale) ? name.charAt(0) + name.slice(1).toLocaleLowerCase(locale) : name;
};

export function MenuOffers({ language, specialItems = [], specialStatus = "loading", home = false }) {
  const t = text[language] || text.cs;
  const available = specialStatus === "ready" && specialItems.length > 0;
  const status = specialStatus === "loading" ? t.specialLoading : specialStatus === "error" ? t.specialError : t.specialEmpty;
  const selected = available && specialItems.find((item) => item.name.toLocaleLowerCase("cs-CZ").includes("tatarák z tuňáka s avokádem"));
  const imageLabel = imageLabels[language] || imageLabels.cs;
  return <section className={`rm-offers r-container${home ? " rm-offers-home" : ""}`} id={home ? "r-home-menu" : undefined} aria-label={t.offers}>
    <a className="rm-lunch" href={routeHref("daily", language)}><div className="rm-offer-topline"><span className="rm-offer-index" aria-hidden="true">01</span><span className="rm-offer-kicker">{t.lunchText}</span></div><h2>{t.lunch}</h2><i className="rm-lunch-signature" aria-hidden="true">Buon pranzo.</i><span className="rm-lunch-link">{t.open}<span className="rm-offer-arrow"><ArrowUpRight size={20} strokeWidth={1.4} /></span></span></a>
    <div className={`rm-special${selected ? " rm-special-with-photo" : ""}`}><div className="rm-offer-topline"><span className="rm-offer-index" aria-hidden="true">02</span><span className="rm-offer-kicker">{available ? t.specialReady : t.specialText}</span></div>
      <div className="rm-special-content"><div className="rm-special-copy"><h2><a href={routeHref("special", language)}>{t.special}</a></h2>
        {available ? <ul>{specialItems.slice(0, 3).map((item) => <li key={item.id || item.name}><span>{offerName(item, language)}</span><strong>{price(item.price, language)}</strong></li>)}</ul> : <p className="rm-special-status" role={specialStatus === "error" ? "alert" : "status"}>{status}</p>}
      </div>{selected && <figure className="rm-special-photo"><img src="/images/menu-2026-tuna-tartare-v1.webp" alt={`${offerName(selected, language)} · ${imageLabel}`} width="1536" height="1024" loading="lazy" decoding="async" /><figcaption><span>{offerName(selected, language)}</span><small>{imageLabel}</small></figcaption></figure>}</div>
      <a className="rm-special-link" href={routeHref("special", language)}>{t.allSpecial}<span className="rm-offer-arrow"><ArrowUpRight size={20} strokeWidth={1.4} /></span></a>
    </div>
  </section>;
}

// Small, unlabelled pen drawings. The category name is always the link text.
const engravings = {
  soups: "M2 14q18-4 36 0q-18 5-36 0Zm1 1q2 12 13 13h8q11-1 13-13M7 17q2 6 6 7m-2-6 3 4m-2 8h16M14 10C18 6 11 7 15 3m5 7c5-4-4-5 1-9m4 10c5-4-3-5 2-8",
  salads: "M3 16q17 4 34 0c-3 17-28 17-34 0Zm5 4 3 4m2-3 2 3M5 16C-1 9 5 5 10 11C4 3 18 2 18 10C21-1 30 3 27 9C35 1 43 12 33 16M14 17C4 8 15 8 18 15Q21 8 25 12q2 2-1 5m2-1q3-6 8-4m-21 18h14",
  starters: "M3 20q17 7 34 0q-7 11-27 6l-7-6Zm3 0c-2-5 3-10 9-11 0-5 8-6 11-3 3 3 3 7 2 9q6 0 6 6m-20 1c-1-8 7-13 13-7m-8 6q0-5 6-5m-4-5q1-3 4-2M6 17q4-6 9-3M8 19q2-4 6-2m-5-7 4 1m0 19h14",
  pasta: "M2 23q18 5 36 0Q20 36 2 23Zm4 0c-1-6 4-5 5-8 2-3 11-3 13-2 8 0 11 7 11 10M10 24q-2-7 9-8c12-4 9 8 13 8m-19 0c1-8 10-6 15 0m-12 0q3-6 8 0M11 18q3-6 10-3m2-2 12-10 1 2-9 9M6 20l5 2",
  pizza: "M2 14C2 1 38 1 38 14v4c0 12-36 12-36 0v-4Zm0 0c0 13 36 13 36 0M6 14c0-9 28-9 28 0s-28 9-28 0Zm6 1a2 1.5 0 1 0 4 0 2 1.5 0 1 0-4 0m10-4q7 1 3 3t-3-3Zm-3 7 4-1m5-2 2-1M8 21l1 2m4 0 1 2m4-1 1 2",
  meat: "M3 19C0 10 11 4 21 5c8 2 12 2 15 7s0 12-7 14c-6 2-9-5-16-3s-8 1-10-4Zm0-3c3 8 9 1 15 3s15 9 19-4M7 14c0-5 10-10 17-5s7 12-4 8-13 2-13-3Zm18-2c2-3 8 0 7 3s-5 3-6 2M11 14l4-5m0 6 4-6m0 6 3-4m4 13 1 2",
  seafood: "M2 15Q16 0 31 13l7-5-2 8 2 7-7-5Q15 31 2 15Zm10-6q5 7 0 13M8 14h1m8-3 3 3-3 3m6-4 2 2-2 3m-6 0 4 1M9 10Q18 0 25 8M14 23l4 4 4-5M4 17h4",
  sides: "M3 12 22 5l15 6v10l-18 7L3 22V12Zm0 0 16 6 18-7M19 18v10M9 12l4 1m1-4 4 2m0 3 3 1m2-4 4 1m-6-4 3 1M6 17v3m5-1v2m4-1v3m8-2 2-2m2 3 4-6m2 3 1-2",
  desserts: "M4 15 25 5q9 2 11 9v11H5L4 15Zm0 0 32-1M5 19l31-1M5 22l31-1M2 26q18 7 36 0M17 11c0-4 7-4 7 0s-7 4-7 0Zm3-3q1-6 7-6m-3 1q-6-2-9 1 7 4 9-1Z",
  drinks: "M4 13q13-4 25 0-12 4-25 0Zm0 0q0 12 12 13t13-13m0 2q10-6 8 0t-10 6M2 25q17 6 33 0-16 10-33 0Zm9-15c5-5-4-5 2-8m3 8c5-5-2-5 2-8m4 8c4-5-2-5 1-7M8 17l3 5m1-4 2 4",
  wine: "M12 2h16c1 7 4 16-8 17C8 18 11 9 12 2Zm-1 8q9 3 18 0-11-3-18 0Zm9 9v9m-8 1q8-2 16 0c-2 2-14 2-16 0Zm3-16 3 3m0-3 2 3m-7-10v2",
  spirits: "M12 3h7v4l-1 1v6c6 4 8 14 2 15H9c-6-2-3-13 4-15V8l-1-1V3Zm1 4h6M9 19h12M7 25h16m-12-7 3-2m14-4h10q1 10-5 10t-5-10Zm0 4h10m-5 6v6m-4 1h8M14 10h3",
};

function DishList({ category, language }) {
  return <div className="rm-dishes">{category.items.map((item, index) => <article className="rm-dish" id={`rm-dish-${category.id}-${index}`} key={item.id || `${item.name}-${index}`}><div className="rm-dish-line"><h3>{item.name}</h3><span aria-hidden="true" /><strong>{price(item.price, language)}</strong></div>{item.description && <p>{item.description}</p>}</article>)}</div>;
}

export default function RestaurantMenu({ categories, language, specialItems, specialStatus, allergy }) {
  const t = text[language] || text.cs;
  const contentRef = useRef(null);
  const railRef = useRef(null);
  const [active, setActive] = useState(categories[0]?.id || "");
  const imageLabel = imageLabels[language] || imageLabels.cs;

  // History may restore the scroll position while the shorter previous page
  // is still mounted. Revisit the anchor once, leaving in-page jumps native.
  useEffect(() => {
    const { hash } = window.location;
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (!target?.closest(".rm-page")) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === hash) target.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [language]);

  useEffect(() => {
    const rail = railRef.current;
    const link = rail.querySelector("[aria-current]");
    if (!link || rail.scrollWidth <= rail.clientWidth) return;
    const x = link.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    if (x >= 0 && x + link.offsetWidth <= rail.clientWidth) return;
    rail.scrollTo({ left: rail.scrollLeft + x - (rail.clientWidth - link.offsetWidth) / 2 });
  }, [active, language]);

  useEffect(() => {
    const elements = [...contentRef.current.querySelectorAll("[data-menu-category]")];
    let observer;
    const observe = () => {
      observer?.disconnect();
      const intersecting = new Map();
      const header = document.querySelector(".r-header")?.getBoundingClientRect().height || 96;
      const bar = document.querySelector(".rm-category-bar")?.getBoundingClientRect().height || 68;
      const top = Math.min(header + bar + 16, window.innerHeight / 2);
      const bottom = Math.max(0, window.innerHeight - top - 160);
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => intersecting.set(entry.target, entry.isIntersecting));
        const visible = elements.filter((element) => intersecting.get(element)).at(-1);
        if (visible) setActive(visible.dataset.menuCategory);
      }, { rootMargin: `-${top}px 0px -${bottom}px 0px`, threshold: 0 });
      elements.forEach((element) => observer.observe(element));
    };
    observe();
    window.addEventListener("resize", observe, { passive: true });
    return () => { observer?.disconnect(); window.removeEventListener("resize", observe); };
  }, [categories]);

  return <div className="rm-page">
    <header className="rm-hero r-container">
      <div className="rm-hero-copy"><p className="r-eyebrow">La nostra cucina · {t.menu}</p><h1>{t.title[0]} <em>{t.title[1]}</em></h1><p className="rm-hero-intro">{t.intro}</p><a className="r-text-link" href="#rm-categories">{t.browse}<ArrowDown size={18} /></a>{newYearOpen() && <a className="r-text-link rm-new-year-link" href={routeHref("newYear", language)}>{(newYearCopy[language] || newYearCopy.cs).menuLink}<ArrowUpRight size={18} /></a>}</div>
      <div className="rm-hero-art"><span className="rm-linen" aria-hidden="true" /><img className="rm-hero-dish" src="/images/editorial-pizza-cutout-v3.webp" alt="Pizza · La Piccola Perla" width="1536" height="1024" fetchPriority="high" /><span className="rm-hero-signature" aria-hidden="true">Buon<br />appetito!</span><span className="rm-hero-caption">La nostra pizza.<br /><span>Fatta con passione.</span></span></div>
    </header>
    <MenuOffers language={language} specialItems={specialItems} specialStatus={specialStatus} />
    <nav className="rm-category-bar" aria-label={t.categories} id="rm-categories">
      <div className="r-container" ref={railRef}>
        {categories.map((category) => (
          <a key={category.id} href={`#r-category-${category.id}`} aria-current={active === category.id ? "location" : undefined} onClick={() => setActive(category.id)}>
            <svg viewBox="0 0 40 32" width="36" height="29" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <path d={engravings[category.id]} />
            </svg>
            {category.label}
          </a>
        ))}
      </div>
    </nav>
    <div className="rm-chapters r-container" ref={contentRef}>
      {categories.map((category, index) => {
        const featured = ["pasta", "pizza", "desserts"].includes(category.id);
        const visual = menuVisuals[category.id];
        const itemIndex = category.items.findIndex((item) => item.name === visual?.name);
        const illustratedItem = category.items[itemIndex];
        const imageSrc = illustratedItem && visual.src;
        const isWine = category.id === "wine";
        return <section className={`rm-chapter rm-chapter-${category.id}${featured ? " rm-chapter-featured" : ""}${isWine ? " rm-chapter-wine" : ""}${imageSrc && !featured && !isWine ? " rm-chapter-photo" : ""}`} id={`r-category-${category.id}`} data-menu-category={category.id} aria-labelledby={`r-heading-${category.id}`} key={category.id}>
          <header className="rm-chapter-heading"><div><span className="rm-chapter-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><p className="r-eyebrow">{category.accent}</p><h2 id={`r-heading-${category.id}`}>{category.label}</h2>{featured && <p className="rm-chapter-description">{t[category.id === "desserts" ? "dessert" : category.id]}</p>}{isWine && <p className="rm-chapter-description"><Wine size={20} strokeWidth={1.2} />{t.wine}</p>}{illustratedItem && <a className="rm-illustrated-dish" href={`#rm-dish-${category.id}-${itemIndex}`}><span>{illustratedItem.name}</span><strong>{price(illustratedItem.price, language)}</strong><ArrowDown size={14} /></a>}{imageSrc && visual.src && <small className="rm-image-note">{imageLabel}</small>}</div>
            {imageSrc && <img src={imageSrc} alt={`${illustratedItem.name}${visual.src ? ` · ${imageLabel}` : ""}`} width="1536" height="1024" loading="lazy" decoding="async" />}
          </header>
          <DishList category={category} language={language} />
        </section>;
      })}
      <p className="rm-allergy">{allergy}</p>
    </div>
  </div>;
}
