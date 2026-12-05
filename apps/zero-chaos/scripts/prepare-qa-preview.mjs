import { cp, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const clientRoot = resolve(import.meta.dirname, "../build/client");
const routedAssets = resolve(clientRoot, "reformas/assets");

await mkdir(routedAssets, { recursive: true });
await cp(resolve(clientRoot, "assets"), routedAssets, {
	recursive: true,
	force: true,
});
