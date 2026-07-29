import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import wasm from "vite-plugin-wasm";
import topLevelAwait from "vite-plugin-top-level-await";
import path from "node:path";

export default defineConfig({
  plugins: [react(), wasm(), topLevelAwait()],
  base: "./",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src")
    }
  },
  optimizeDeps: {
    exclude: ["argon2-browser"]
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "esnext"
  },
  server: {
    port: 5173,
    strictPort: true
  }
});
