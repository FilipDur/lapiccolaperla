import { build } from "vite";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writePublicPages } from "./site-pages.mjs";

await build();
// Preserve the original gallery, logo and social preview URLs from the HTML site.
// Vite otherwise only emits hashed imports from the current React application.
for (const name of ["1.avif", "2.avif", "3.avif", "4.avif", "5.avif", "6.avif", "Logo.avif", "Logos.avif", "ig.png", "webp/_DSR0014.webp"]) {
  const target = resolve("dist/images", name);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(resolve("images", name), target);
}
await build({ build: {
  ssr: "src/entry-server.jsx", outDir: ".server", emptyOutDir: true,
  rollupOptions: { input: resolve("src/entry-server.jsx"), output: { entryFileNames: "entry-server.js" } }
} });
await mkdir(".server/templates", { recursive: true });
for (const language of ["cs", "en", "it", "de"]) {
  const file = language === "cs" ? "index.html" : `${language}.html`;
  await writeFile(`.server/templates/${language}.html`, await readFile(`dist/${file}`, "utf8"));
}
const { renderDocument } = await import(pathToFileURL(resolve(".server/entry-server.js")).href);
await writePublicPages(resolve("dist"), renderDocument);
console.log("Prerendered public documents; dynamic renderer and templates ready in .server.");
