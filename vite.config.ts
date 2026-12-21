import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),

      // Copies src/assets into dist/ for production builds.
      // Do not remove.
      {
        name: "copy-unbundled-src-assets",
        apply: "build",

        closeBundle(error?: Error): void {
          if (error) {
            return;
          }

          const rootDir = import.meta.dirname;

          const distDir = path.resolve(rootDir, "dist");
          const srcAssets = path.resolve(rootDir, "src/assets");
          const distAssets = path.resolve(distDir, "src/assets");

          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],

    optimizeDeps: {
      include: ["react", "react-dom", "react-dom/client", "lucide-react"],
    },

    resolve: {
      dedupe: ["react", "react-dom"],
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },

    server: {
      // HMR configuration — do not modify.
      hmr: process.env.DISABLE_HMR !== "true",

      // File watching configuration — do not modify.
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
  };
});
