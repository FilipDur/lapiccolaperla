import { next, rewrite } from "@vercel/functions";
import { getRedirectUrl, SITE_URL } from "./src/restaurant/seo.js";

// vercel.json keeps the same host redirects for the excluded static/API paths.
export const config = { matcher: ["/((?!api/|assets/|images/|src/|node_modules/|_vercel/|@).*)"] };

const hostLanguages = new Map([
  ["cs.lapiccolaperla.cz", "cs"],
  ["en.lapiccolaperla.cz", "en"],
  ["it.lapiccolaperla.cz", "it"],
  ["de.lapiccolaperla.cz", "de"],
  ["www.lapiccolaperla.cz", "cs"],
  ["lapiccolaperla.vercel.app", "cs"],
]);

export default function middleware(request) {
  const url = new URL(request.url);
  const defaultLanguage = hostLanguages.get(url.hostname);
  if (defaultLanguage) {
    // Resolve the host, path and ?lang together. A path with an explicit
    // language wins over the host. Unknown paths must still reach a 404.
    const redirect = getRedirectUrl(url, defaultLanguage);
    if (redirect) return Response.redirect(new URL(redirect, SITE_URL), 308);
    const target = new URL(SITE_URL);
    target.pathname = url.pathname;
    target.search = url.search;
    return Response.redirect(target, 308);
  }
  if (/^\/google260a340fd746cdf3(?:\.html)?$/.test(url.pathname)) return next();
  if (/^\/admin(?:\.html)?\/?$/.test(url.pathname)) {
    if (url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
      return Response.redirect(url, 308);
    }
    return next();
  }
  const redirect = getRedirectUrl(url);
  if (redirect) return Response.redirect(new URL(redirect, url.origin), 308);
  // Unknown HTML documents need the same localized 404 as extensionless pages.
  if (url.pathname.includes(".") && !/\.html\/?$/.test(url.pathname) && url.pathname !== "/sitemap.xml") return next();
  if (!["GET", "HEAD"].includes(request.method)) return next();
  const target = new URL("/api/public-page", url.origin);
  target.searchParams.set("url", url.pathname + url.search);
  return rewrite(target);
}
