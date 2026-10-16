import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import viteTsConfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

export default defineConfig({
  plugins: [
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ["./tsconfig.json"],
    }),
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
    }),
    // Vercel auto-detects Nitro and applies its own preset at build time.
    nitro(),
    viteReact(),
  ],
  resolve: {
    alias: {
      "lucide-react": "lucide-react/dist/esm/lucide-react.mjs",
    },
  },
  ssr: {
    noExternal: ["lucide-react"],
  },
});
