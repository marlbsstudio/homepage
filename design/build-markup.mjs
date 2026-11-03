// Rebuilds app/markup.ts from design/markup.html
import { readFileSync, writeFileSync } from "node:fs";
const html = readFileSync(new URL("./markup.html", import.meta.url), "utf8");
writeFileSync(new URL("../app/markup.ts", import.meta.url),
  "// MARLBS page structure and copy. Source: design/markup.html (edit there, then run: node design/build-markup.mjs)\nexport const markup = " + JSON.stringify(html) + ";\n");
