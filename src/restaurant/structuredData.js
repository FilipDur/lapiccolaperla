import { routeHref } from "./routes.js";
import { newYearCopy, newYearDate, newYearMenuPrice } from "./newYearCopy.js";

function menuItem({ name, description, price }) {
  const item = { "@type": "MenuItem", name };
  if (description) item.description = description;
  // Only a single, explicit CZK amount is an offer. Never guess a variable price.
  const amount = /^(\d+|\d{1,3}(?:\s\d{3})+)\s+(?:Kč|CZK)$/.exec(price);
  if (amount) {
    item.offers = { "@type": "Offer", price: Number(amount[1].replace(/\s/g, "")), priceCurrency: "CZK" };
  }
  return item;
}

/** Shared by browser navigation and server HTML; never mutate the base graph. */
export function getStructuredData(source, { page, language }, seo, siteUrl, menuCategories) {
  const data = source && typeof source === "object" ? JSON.parse(JSON.stringify(source)) : { "@context": "https://schema.org" };
  const graph = Array.isArray(data["@graph"]) ? data["@graph"] : [];
  const previousPage = graph.find((entity) => entity["@type"] === "WebPage") || {};
  data["@graph"] = graph.filter((entity) => !["WebPage", "Event", "Menu"].includes(entity["@type"]));
  const restaurant = data["@graph"].find((entity) => entity["@type"] === "Restaurant");
  if (restaurant) {
    // Keep Google's menu URL alongside Schema.org's hasMenu. Only the menu
    // document itself contains the full, localized Menu entity.
    restaurant.menu = `${siteUrl}${routeHref("menu", language)}`;
    restaurant.hasMenu = restaurant.menu;
  }
  if (page !== "notFound" && seo.canonical) {
    const inLanguage = (seo.locale || seo.htmlLang).replace("_", "-");
    const mainEntity = { "@id": `${siteUrl}/#restaurant` };
    if (page === "menu" && menuCategories?.length) {
      mainEntity["@id"] = `${seo.canonical}#menu`;
      if (restaurant) restaurant.hasMenu = mainEntity;
      data["@graph"].push({
        "@type": "Menu",
        "@id": mainEntity["@id"],
        url: seo.canonical,
        name: seo.title,
        inLanguage,
        hasMenuSection: menuCategories.map(({ id, label, items }) => ({
          "@type": "MenuSection",
          name: label,
          url: `${seo.canonical}#r-category-${id}`,
          hasMenuItem: items.map(menuItem),
        })),
      });
    }
    data["@graph"].push({
      ...previousPage,
      "@type": "WebPage",
      "@id": `${seo.canonical}#webpage`,
      url: seo.canonical,
      name: seo.title,
      description: seo.description,
      inLanguage,
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": `${siteUrl}/#restaurant` },
      mainEntity,
    });
  }
  // The New Year's Eve dinner as an Event, so Google can show the date and price
  // for "silvestr praha restaurace" / "new years eve dinner prague" queries.
  if (page === "newYear" && seo.canonical) {
    data["@graph"].push({
      "@type": "Event",
      "@id": `${seo.canonical}#event`,
      name: (newYearCopy[language] || newYearCopy.cs).eventName,
      description: seo.description,
      startDate: newYearDate,
      endDate: newYearDate,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      inLanguage: (seo.locale || seo.htmlLang).replace("_", "-"),
      url: seo.canonical,
      image: [`${siteUrl}/images/capodanno-pour.webp`],
      location: {
        "@type": "Restaurant",
        "@id": `${siteUrl}/#restaurant`,
        name: "La Piccola Perla",
        address: { "@type": "PostalAddress", streetAddress: "Perlová 412/1", addressLocality: "Praha 1", postalCode: "110 00", addressCountry: "CZ" },
      },
      organizer: { "@type": "Organization", name: "La Piccola Perla", url: siteUrl },
      offers: {
        "@type": "Offer",
        price: newYearMenuPrice,
        priceCurrency: "CZK",
        url: seo.canonical,
      },
    });
  }
  return data;
}
