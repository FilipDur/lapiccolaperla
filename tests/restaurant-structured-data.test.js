import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import react from "@vitejs/plugin-react";
import { createServer } from "vite";
import { getPageSeo, publicLanguages, publicRoutes, SITE_URL } from "../src/restaurant/seo.js";
import { getStructuredData } from "../src/restaurant/structuredData.js";

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const entity = (data, type) => data["@graph"].find(item => item["@type"] === type);
const unescapeText = text => text.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

test("localized Menu JSON-LD matches rendered headings, dishes and prices and disappears on navigation", async () => {
  const server = await createServer({
    configFile: false, plugins: [react()], appType: "custom", logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  try {
    const { renderDocument } = await server.ssrLoadModule("/src/entry-server.jsx");
    for (const language of publicLanguages) {
      const template = await read(language === "cs" ? "index.html" : `${language}.html`);
      const html = renderDocument(template, { page: "menu", language });
      const data = schema(html);
      const restaurant = entity(data, "Restaurant");
      const menu = entity(data, "Menu");
      assert.equal(menu.url, getPageSeo("menu", language).canonical);
      assert.equal(menu.inLanguage, entity(data, "WebPage").inLanguage);
      assert.equal(restaurant.menu, menu.url);
      assert.equal(restaurant.hasMenu["@id"], menu["@id"]);
      assert.equal(entity(data, "WebPage").mainEntity["@id"], menu["@id"]);
      assert.equal(restaurant.address.streetAddress, "Perlová 412/1");
      assert.ok(html.includes(`href="${restaurant.hasMap}"`));
      assert.ok(html.includes(`href="tel:${restaurant.telephone}"`));

      const chapters = [...html.matchAll(/<section [^>]*data-menu-category="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)];
      assert.ok(chapters.length > 0);
      assert.equal(menu.hasMenuSection.length, chapters.length);
      chapters.forEach(([, id, chapter], index) => {
        const section = menu.hasMenuSection[index];
        assert.equal(section.url, `${menu.url}#r-category-${id}`);
        assert.ok(html.includes(`id="r-category-${id}"`));
        assert.equal(section.name, unescapeText(chapter.match(/<h2[^>]*>(.*?)<\/h2>/)[1]));
        const dishes = [...chapter.matchAll(/<article\b[^>]*>(.*?)<\/article>/g)];
        assert.ok(dishes.length > 0);
        assert.equal(section.hasMenuItem.length, dishes.length);
        dishes.forEach(([, dish], dishIndex) => {
          const item = section.hasMenuItem[dishIndex];
          assert.equal(item.name, unescapeText(dish.match(/<h3>(.*?)<\/h3>/)[1]));
          assert.equal(item.description || "", unescapeText(dish.match(/<p>(.*?)<\/p>/)?.[1] || ""));
          const price = dish.match(/<strong>(.*?)<\/strong>/)[1];
          if (/^\d[\d ]* (Kč|CZK)$/.test(price)) {
            assert.equal(item.offers.priceCurrency, "CZK");
            assert.equal(item.offers.price, Number(price.replace(/\D/g, "")));
          } else {
            assert.equal(item.offers, undefined);
          }
        });
      });

      const next = getStructuredData(data, { page: "contact", language }, getPageSeo("contact", language), SITE_URL);
      assert.equal(entity(next, "Menu"), undefined);
      assert.equal(entity(next, "Restaurant").hasMenu, menu.url);
      assert.equal(entity(next, "WebPage").mainEntity["@id"], restaurant["@id"]);
      assert.deepEqual(data, schema(html), "navigation must not mutate the source");
    }
  } finally { await server.close(); }
});

test("a range, price on request or amount per unit never becomes a single offer", async () => {
  const items = ["199 / 299 Kč", "dle nabídky", "199 Kč / 100 g", "1 099 Kč"].map(price => ({ name: "Test", price }));
  const categories = [{ id: "pizza", label: "Pizza", items }];
  const route = { page: "menu", language: "cs" };
  const build = source => getStructuredData(source, route, getPageSeo("menu"), SITE_URL, categories);
  const data = build(build(schema(await read("index.html"))));
  assert.equal(data["@graph"].filter(item => item["@type"] === "Menu").length, 1);
  assert.deepEqual(entity(data, "Menu").hasMenuSection[0].hasMenuItem.map(item => item.offers?.price),
    [undefined, undefined, undefined, 1099]);
});

test("llms.txt lists canonical menu URLs and the public restaurant contacts", async () => {
  const text = await read("public/llms.txt");
  const urls = [...text.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(match => match[1]);
  const restaurant = entity(schema(await read("index.html")), "Restaurant");
  const allowed = new Set(publicRoutes.map(route => SITE_URL + route.path));
  for (const action of restaurant.potentialAction) allowed.add(action.target);
  for (const url of urls) assert.ok(allowed.has(url), url);
  for (const route of publicRoutes.filter(route => ["home", "menu", "daily"].includes(route.page) || ["/kontakt", "/galerie"].includes(route.path))) {
    assert.ok(urls.includes(SITE_URL + route.path), route.path);
  }
  assert.ok(text.includes("Perlová 412/1"));
  assert.ok(text.includes(restaurant.email));
  assert.ok(text.replaceAll(" ", "").includes(restaurant.telephone));
});
