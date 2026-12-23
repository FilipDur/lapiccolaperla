import assert from "node:assert/strict";
import test from "node:test";
import middleware from "../middleware.js";
import { parseRoute, routeHref, translatedSectionHash } from "../src/restaurant/routes.js";
import { getRedirectUrl, publicRoutes, SITE_URL } from "../src/restaurant/seo.js";

const canonicalPaths = new Set(publicRoutes.map(route => route.path));
const campaign = "?utm_source=firmy.cz&utm_medium=ppd&utm_campaign=firmy.cz-12895736";

function checkRedirect(source, target) {
  for (const method of ["GET", "HEAD"]) {
    const response = middleware(new Request(source, { method }));
    assert.equal(response.status, 308, source);
    const location = response.headers.get("location");
    assert.equal(location, SITE_URL + target, source);
    const destination = new URL(location);
    assert.ok(canonicalPaths.has(destination.pathname), location);
    assert.equal(getRedirectUrl(destination), null, "must not redirect again: " + location);
    const final = middleware(new Request(location, { method }));
    assert.equal(final.headers.get("location"), null);
    assert.equal(new URL(final.headers.get("x-middleware-rewrite")).pathname, "/api/public-page");
  }
}

test("historical links from GSC, referring sites and Ahrefs lead to the relevant document or section", () => {
  for (const [source, target] of [
    ["/cz/menu", "/menu"], ["/cz/menu.html/", "/menu"], ["/menu.html", "/menu"],
    ["/copy-of-home", "/menu"], ["/gallery?lang=cs", "/galerie"], ["/contact", "/kontakt"],
    ["/restaurant", "/o-nas"], ["/team", "/o-nas#team"],
    ["/vinný-lístek.html", "/menu#r-category-wine"],
    ["/vinn%C3%BD-l%C3%ADstek.html?ref=wine&ref=cz", "/menu?ref=wine&ref=cz#r-category-wine"],
    ["/vinny-listek.html/?lang=it&utm_source=maps", "/it/menu?utm_source=maps#r-category-wine"],
    ["/index.html", "/"], ["/index-en.html", "/en"],
  ]) {
    for (const host of ["lapiccolaperla.cz", "www.lapiccolaperla.cz", "cs.lapiccolaperla.cz"]) {
      checkRedirect("https://" + host + source, target);
    }
  }
  checkRedirect("https://cs.lapiccolaperla.cz/" + campaign, "/" + campaign);
  checkRedirect("https://www.lapiccolaperla.cz/", "/");
  checkRedirect("https://lapiccolaperla.vercel.app/en/gallery", "/en/galerie");
});

test("language subdomains supply defaults without overriding explicit language links or Czech-only lunch", () => {
  for (const language of ["cs", "en", "it", "de"]) {
    const host = "https://" + language + ".lapiccolaperla.cz";
    for (const { page, path } of publicRoutes.filter(route => route.language === "cs")) {
      checkRedirect(host + path, routeHref(page, language));
    }
    checkRedirect(host + "/home", routeHref("home", language));
    checkRedirect(host + "/novorocni-menu", routeHref("newYear", language));
    checkRedirect(host + "/gallery.html/", routeHref("gallery", language));
    checkRedirect(host + "/it/contact", "/it/kontakt");
    checkRedirect(host + "/cz/menu", "/menu");
    checkRedirect(host + "/de/menu.html?lang=en&x=1&x=2", "/en/menu?x=1&x=2");
    checkRedirect(host + "/en/denni-menu", "/denni-menu");
  }
});

test("unrelated URLs stay unknown, and a preview host is never forced onto production", () => {
  for (const path of ["/.html", "/en/.html/", "/cz/unknown", "/cz/contact", "/team/photos", "/restaurant-news", "/menu.pdf", "/wine-cellar", "/vinny-listek-2020"]) {
    assert.equal(parseRoute(path, "#kontakt").page, "notFound", path);
    assert.equal(getRedirectUrl(path + "?lang=it"), null);
    const response = middleware(new Request("https://www.lapiccolaperla.cz" + path));
    assert.equal(response.headers.get("location"), SITE_URL + path);
  }
  assert.equal(middleware(new Request("https://perla-preview.vercel.app/en/menu")).headers.get("location"), null);
});

test("original HTML section links retain the language and ordinary menu anchors remain native", () => {
  for (const language of ["cs", "en", "it", "de"]) {
    for (const [hash, page] of Object.entries({ onas: "about", galerie: "gallery", kontakt: "contact", rezervace: "contact", hero: "home" })) {
      assert.deepEqual(parseRoute(routeHref("home", language), "#" + hash), { page, language });
    }
    assert.deepEqual(parseRoute(routeHref("menu", language), "#r-category-wine"), { page: "menu", language });
  }
});

test("language changes keep only matching team and menu sections", () => {
  const categories = [{ id: "wine" }];
  for (const language of ["cs", "en", "it", "de"]) {
    const about = parseRoute(routeHref("about", language), "#team");
    const menu = parseRoute(routeHref("menu", language), "#r-category-wine");
    for (const target of ["cs", "en", "it", "de"]) {
      const nextAbout = parseRoute(routeHref("about", target));
      const nextMenu = parseRoute(routeHref("menu", target));
      assert.equal(translatedSectionHash(about, nextAbout, "#team"), language === target ? "" : "#team");
      assert.equal(translatedSectionHash(menu, nextMenu, "#r-category-wine", categories), language === target ? "" : "#r-category-wine");
      assert.equal(translatedSectionHash(about, nextMenu, "#team"), "");
      assert.equal(translatedSectionHash(menu, nextAbout, "#r-category-wine", categories), "");
      assert.equal(translatedSectionHash(about, nextAbout, "#unknown"), "");
      assert.equal(translatedSectionHash(menu, nextMenu, "#r-category-unknown", categories), "");
    }
  }
});
