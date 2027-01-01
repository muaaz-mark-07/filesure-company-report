import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative paths, so the build works at a domain root or under a GitHub Pages folder.
  base: "./",
  plugins: [react()],
  test: { include: ["tests/**/*.test.ts"] },
});
