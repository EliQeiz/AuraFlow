import { build } from "vite";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { existsSync } from "node:fs";

const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const names = ["jollof-vibes", "offscript", "lincoln-hotel"];
for (const name of names) {
  const root = join(project, "showcase-sources", name);
  const outDir = join(project, "public", "showcases", name);
  if (!existsSync(join(root, "index.html")))
    throw new Error(`Missing showcase source: ${name}`);
  await build({
    configFile: false,
    root,
    base: `/showcases/${name}/`,
    build: { outDir, emptyOutDir: true },
    logLevel: "warn",
  });
  console.log(`Built /showcases/${name}/index.html`);
}
