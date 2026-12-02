import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.resolve(scriptDirectory, "../dist");
const assetsDirectory = path.join(distDirectory, "assets");
const indexPath = path.join(distDirectory, "index.html");

function preloadHomeChunk() {
	const html = fs.readFileSync(indexPath, "utf8");
	const entryFile = html.match(/<script[^>]+src="\/assets\/(index-[^"]+\.js)"/)?.[1];
	if (!entryFile) throw new Error("Production JavaScript entry was not found.");

	const entry = fs.readFileSync(path.join(assetsDirectory, entryFile), "utf8");
	const homeChunk = entry.match(/(?:\.\/|\/assets\/)?(Home-[A-Za-z0-9_-]+\.js)/)?.[1];
	if (!homeChunk) throw new Error("The Home route chunk was not found in the entry.");

	if (html.includes(`/assets/${homeChunk}`)) return;

	const preload = `    <link rel="modulepreload" crossorigin href="/assets/${homeChunk}" />\n`;
	fs.writeFileSync(indexPath, html.replace("</head>", `${preload}  </head>`));
	console.log(`✅ Home chunk preload added: ${homeChunk}`);
}

try {
	preloadHomeChunk();
} catch (error) {
	console.error("❌ Could not preload the Home chunk:", error);
	process.exit(1);
}
