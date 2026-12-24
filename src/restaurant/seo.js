import { restaurantRoutes, parseRoute, routeHref } from './routes.js';
import { getStructuredData } from './structuredData.js';
import { newYearCopy } from './newYearCopy.js';
export const SITE_URL = 'https://lapiccolaperla.cz';
export const publicLanguages = ['cs', 'en', 'it', 'de'];
export const routeLabels = {
  cs: { home: "Úvod", about: "O nás", menu: "Jídelní lístek", daily: "Denní menu", gallery: "Galerie", reservation: "Rezervace", contact: "Kontakt", special: "Speciální nabídka", privacy: "Ochrana soukromí", notFound: "Stránka nenalezena" },
  en: { home: "Home", about: "Our story", menu: "Menu", daily: "Lunch menu", gallery: "Gallery", reservation: "Reservations", contact: "Contact", special: "Special menu", privacy: "Privacy", notFound: "Page not found" },
  it: { home: "Home", about: "Il ristorante", menu: "Menù", daily: "Menù del pranzo", gallery: "Galleria", reservation: "Prenotazioni", contact: "Contatti", special: "Specialità", privacy: "Informativa sulla privacy", notFound: "Pagina non trovata" },
  de: { home: "Startseite", about: "Über uns", menu: "Speisekarte", daily: "Mittagsmenü", gallery: "Galerie", reservation: "Reservierung", contact: "Kontakt", special: "Spezialitäten", privacy: "Datenschutz", notFound: "Seite nicht gefunden" }
};

const homeTitles = {
  cs: "Italská restaurace Praha 1 – Staré Město | La Piccola Perla",
  en: "Italian Restaurant in Prague Old Town | La Piccola Perla",
  it: "Ristorante italiano a Praga centro | La Piccola Perla",
  de: "Italienisches Restaurant Prag Altstadt | La Piccola Perla"
};

const pageTitles = {
  cs: { menu: "Pizza a pasta v Praze 1: jídelní lístek", daily: "Denní menu Praha 1", reservation: "Rezervace stolu v Praze 1", contact: "Kontakt a cesta do restaurace v Praze 1", special: "Speciální menu v Praze 1", about: "O restauraci v Perlové ulici, Praha 1", gallery: "Galerie restaurace v Praze 1" },
  en: { menu: "Pizza and Pasta Menu, Prague 1 Old Town", reservation: "Book a Table in Prague 1", contact: "Contact and Directions in Prague 1", special: "Special Menu in Prague 1", about: "About our Italian restaurant in Prague 1", gallery: "Restaurant gallery, Prague 1" },
  it: { menu: "Menù: pizza, pasta e prezzi a Praga 1", reservation: "Prenota un tavolo a Praga 1", contact: "Contatti e indicazioni a Praga 1", special: "Menù speciale a Praga 1", about: "Il ristorante italiano a Praga 1", gallery: "Galleria del ristorante, Praga 1" },
  de: { menu: "Pizza und Pasta in Prag 1: Speisekarte", reservation: "Tisch reservieren in Prag 1", contact: "Kontakt und Anfahrt in Prag 1", special: "Aktuelle Spezialitäten in Prag 1", about: "Unser Restaurant in der Prager Altstadt", gallery: "Bildergalerie des Restaurants, Prag 1" }
};

const descriptions = {
  cs: {
    home: "Italská restaurace v Praze 1, pár kroků od Staroměstského náměstí. Pasta, pizza, mořské plody a italská vína. Otevřeno denně 11:00–23:00.",
    about: "Poznejte La Piccola Perla, italskou restauraci v pražském Starém Městě. Náš příběh, kuchyně a místo pro společné chvíle u stolu.",
    menu: "Jídelní a nápojový lístek La Piccola Perla v Praze 1 s cenami: pasta, pizza, ryby, maso, dezerty a italská vína. Vyberte si a rezervujte stůl.",
    daily: "Dnešní polední nabídka La Piccola Perla v Praze 1. Denní menu podáváme od pondělí do pátku od 11:00 do 14:30.",
    gallery: "Prohlédněte si fotografie interiéru, italských jídel a atmosféry restaurace La Piccola Perla v Perlové ulici v Praze.",
    reservation: "Rezervujte si stůl v italské restauraci La Piccola Perla v Perlové ulici v Praze 1. Online rezervace nebo telefon +420 224 282 537, denně 11:00–23:00.",
    contact: "Najdete nás na adrese Perlová 412/1, Praha 1. Telefon +420 224 282 537, otevírací doba denně 11:00–23:00. Mapa a kontaktní údaje.",
    special: "Aktuální speciální nabídka italské restaurace La Piccola Perla v Praze 1. Sezonní speciality s cenami doplňující naše stálé menu.",
    privacy: "Informace o ochraně soukromí na webu La Piccola Perla: provozovatel, údaje návštěvníků, místní úložiště, externí služby a kontakt pro dotazy.",
    notFound: "Tuto stránku jsme nenašli. Prohlédněte si menu, rezervujte stůl nebo navštivte úvodní stránku La Piccola Perla."
  },
  en: {
    home: "Italian restaurant in Prague Old Town, steps from Old Town Square. Pasta, pizza, seafood and Italian wines. Open daily 11:00–23:00. Book a table.",
    about: "Meet La Piccola Perla, an Italian restaurant in Prague Old Town. Discover our story, our food and a place to enjoy time around the table.",
    menu: "Explore the food and drinks menu with prices at La Piccola Perla in Prague 1: pasta, pizza, seafood, desserts and Italian wines. Book your table online.",
    gallery: "Explore photographs of our restaurant, Italian dishes and the atmosphere at La Piccola Perla on Perlová Street in Prague.",
    reservation: "Book a table at La Piccola Perla, an Italian restaurant on Perlová Street in Prague 1. Reserve online or call +420 224 282 537. Open daily 11:00–23:00.",
    contact: "Find La Piccola Perla at Perlová 412/1, Prague 1. Call +420 224 282 537. Open every day 11:00–23:00. Directions and contact details.",
    special: "Discover the current special menu at La Piccola Perla in Prague. Seasonal Italian dishes with prices, alongside our regular menu.",
    privacy: "Privacy information for the La Piccola Perla website: the operator, visitor data, browser storage, external services and contact details for enquiries.",
    notFound: "We could not find this page. Explore the menu, book a table or visit the La Piccola Perla home page."
  },
  it: {
    home: "Ristorante italiano a pochi passi dalla Piazza della Città Vecchia a Praga. Pasta, pizza, pesce e vini italiani. Aperto ogni giorno 11:00–23:00.",
    about: "Conosci La Piccola Perla, ristorante italiano nel centro storico di Praga. La nostra storia, la cucina e il piacere di stare a tavola.",
    menu: "Consulta il menù con prezzi di La Piccola Perla a Praga 1: pasta, pizza, pesce, carne, dolci, vini italiani e bevande. Scegli e prenota un tavolo.",
    gallery: "Guarda le fotografie del ristorante, dei piatti italiani e dell’atmosfera di La Piccola Perla in via Perlová a Praga.",
    reservation: "Prenota un tavolo al ristorante italiano La Piccola Perla in via Perlová, Praga 1. Online o al +420 224 282 537. Aperto ogni giorno dalle 11:00 alle 23:00.",
    contact: "La Piccola Perla si trova in Perlová 412/1, Praga 1. Telefono +420 224 282 537. Aperto ogni giorno 11:00–23:00. Mappa e contatti.",
    special: "Scopri le specialità del momento di La Piccola Perla a Praga. Piatti italiani stagionali con prezzi, accanto al nostro menù abituale.",
    privacy: "Informazioni sulla privacy del sito La Piccola Perla: gestore, dati dei visitatori, memoria del browser, servizi esterni e contatti per le richieste.",
    notFound: "Questa pagina non è stata trovata. Consulta il menù, prenota un tavolo o visita la pagina iniziale di La Piccola Perla."
  },
  de: {
    home: "Italienisches Restaurant in der Prager Altstadt, nur wenige Schritte vom Altstädter Ring. Pasta, Pizza, Meeresfrüchte und italienische Weine. Jetzt Tisch reservieren.",
    about: "Lernen Sie La Piccola Perla kennen, ein italienisches Restaurant in der Prager Altstadt. Unsere Geschichte, unsere Küche und schöne Stunden am Tisch.",
    menu: "Speisekarte mit Preisen von La Piccola Perla in Prag 1: Pasta, Pizza, Fisch, Fleisch, Desserts, italienische Weine und Getränke. Wählen Sie aus und reservieren Sie.",
    gallery: "Fotos von unserem Restaurant, von italienischen Gerichten und der Atmosphäre bei La Piccola Perla in der Perlová-Straße in Prag.",
    reservation: "Reservieren Sie einen Tisch bei La Piccola Perla in der Perlová-Straße, Prag 1. Online oder unter +420 224 282 537. Täglich geöffnet 11:00–23:00.",
    contact: "La Piccola Perla finden Sie in der Perlová 412/1, Prag 1. Telefon +420 224 282 537, täglich geöffnet 11:00–23:00. Karte und Kontaktdaten.",
    special: "Die aktuellen Spezialitäten von La Piccola Perla in Prag: saisonale italienische Gerichte mit Preisen, ergänzend zu unserer Speisekarte.",
    privacy: "Datenschutzhinweise der Website von La Piccola Perla: Betreiber, Besucherdaten, Browser-Speicher, externe Dienste und Kontakt für Anfragen.",
    notFound: "Diese Seite haben wir leider nicht gefunden. Sehen Sie sich die Speisekarte an, reservieren Sie einen Tisch oder besuchen Sie die Startseite von La Piccola Perla."
  }
};


export const publicRoutes = publicLanguages.flatMap(language => Object.keys(restaurantRoutes)
  .filter(page => language === 'cs' || page !== 'daily')
  .map(page => ({page, language, path: routeHref(page, language)})));

export function getRedirectUrl(input, defaultLanguage = 'cs') {
  const original = input instanceof URL ? input : new URL(input, SITE_URL);
  const url = new URL(original.href);
  const route = parseRoute(url.pathname, '', defaultLanguage);
  if (route.page === 'notFound') return null;
  const requestedLanguage = url.searchParams.get('lang');
  const hasLanguage = publicLanguages.includes(requestedLanguage);
  const path = routeHref(route.page, hasLanguage ? requestedLanguage : route.language);
  if (hasLanguage) url.searchParams.delete('lang');
  const target = path + url.search + (url.hash || route.hash || '');
  return target === original.pathname + original.search + original.hash ? null : target;
}

export function getPageSeo(page, language = 'cs', {hasSpecialMenu = false} = {}) {
  const locale = page === 'daily' ? 'cs' : publicLanguages.includes(language) ? language : 'cs';
  const knownPage = Object.hasOwn(restaurantRoutes, page) ? page : 'notFound';
  const path = routeHref(knownPage, locale);
  const campaign = knownPage === 'newYear' ? newYearCopy[locale] : null;
  return {
    title: knownPage === 'home' ? homeTitles[locale] : (campaign?.seoTitle || pageTitles[locale][knownPage] || routeLabels[locale][knownPage]) + ' | La Piccola Perla',
    description: campaign?.seoDescription || descriptions[locale][knownPage], path,
    canonical: knownPage === 'notFound' ? null : SITE_URL + path,
    htmlLang: locale, locale: {cs:'cs_CZ',en:'en_US',it:'it_IT',de:'de_DE'}[locale],
    robots: knownPage === 'notFound' || (knownPage === 'special' && !hasSpecialMenu) ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    alternates: knownPage === 'notFound' ? [] : (knownPage === 'daily' ? ['cs'] : publicLanguages).map(code => ({language:code,href:SITE_URL+routeHref(knownPage,code)}))
  };
}

export function applyPageSeo(page, language, options) {
  const seo = getPageSeo(page, language, options);
  document.documentElement.lang = seo.htmlLang;
  document.title = seo.title;
  const setMeta = (attribute, key, value) => {
    let element = document.head.querySelector('meta[' + attribute + '="' + key + '"]');
    if (!element) { element = document.createElement('meta'); element.setAttribute(attribute,key); document.head.appendChild(element); }
    element.setAttribute('content', value);
  };
  for (const key of ['robots','googlebot','bingbot','slurp']) setMeta('name',key,seo.robots);
  setMeta('name','description',seo.description);
  for (const [attribute,key,value] of [
    ['property','og:title',seo.title],['property','og:description',seo.description],
    ['property','og:locale',seo.locale],
    ['name','twitter:title',seo.title],['name','twitter:description',seo.description]
  ]) setMeta(attribute,key,value);
  document.head.querySelectorAll('meta[property="og:locale:alternate"],meta[property="og:url"]').forEach(element=>element.remove());
  if (seo.canonical) setMeta('property','og:url',seo.canonical);
  for (const alternate of seo.alternates.filter(entry=>entry.language!==seo.htmlLang)) {
    const element=document.createElement('meta');
    element.setAttribute('property','og:locale:alternate');
    element.setAttribute('content',getPageSeo(page,alternate.language,options).locale);
    document.head.appendChild(element);
  }
  document.head.querySelectorAll('link[rel="canonical"],link[rel="alternate"][hreflang]').forEach(element=>element.remove());
  const addLink = attrs => { const element=document.createElement('link'); Object.entries(attrs).forEach(([key,value])=>element.setAttribute(key,value));document.head.appendChild(element); };
  if (seo.canonical) addLink({rel:'canonical',href:seo.canonical});
  for (const alternate of seo.alternates) addLink({rel:'alternate',hreflang:alternate.language,href:alternate.href});
  if (seo.alternates.length) addLink({rel:'alternate',hreflang:'x-default',href:seo.alternates.find(entry=>entry.language==='cs').href});
  const schema=document.head.querySelector('script[type="application/ld+json"]');
  if (schema) { try { schema.textContent=JSON.stringify(getStructuredData(JSON.parse(schema.textContent),{page,language:seo.htmlLang},seo,SITE_URL,options?.menuCategories)); } catch {} }
}
