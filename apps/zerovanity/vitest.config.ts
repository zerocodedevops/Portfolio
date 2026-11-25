import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["@testing-library/jest-dom/vitest"],
    coverage: {
      provider: "v8",
      include: [
        "src/**/*.{ts,tsx}",
        "!src/vite-env.d.ts",
        "!src/images.d.ts",
        "!src/routes.tsx",
      ],
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@zerovanity": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
