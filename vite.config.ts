import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    resolve: {
      alias: {
        "lucide-react": "lucide-react/dist/esm/lucide-react.mjs",
      },
    },
    ssr: {
      noExternal: ["lucide-react"],
    },
  },
});
