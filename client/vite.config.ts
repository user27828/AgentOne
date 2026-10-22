import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import dotenv from "dotenv";

// Load vars from parent dir
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env"), quiet: true });

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {},
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        sourcemapExcludeSources: true, // Exclude sourcemap dependencies
      },
    },
  },
});
