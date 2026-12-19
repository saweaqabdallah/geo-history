// Static single-page build for Firebase Hosting.
//
//   npm run build:firebase   ->   dist/client/  (index.html + assets/)
//
// The default `vite.config.ts` (Lovable's SSR/Cloudflare build) is left untouched
// so the Lovable editor and publishing keep working. This config does not use Nitro
// or any server runtime: TanStack Start's SPA mode prerenders one HTML shell and the
// router, Firebase Auth and Firestore all run in the browser.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tanstackStart({
      spa: {
        enabled: true,
        prerender: {
          // Firebase Hosting serves /index.html at "/", replacing the default welcome page.
          outputPath: "/index.html",
          crawlLinks: false,
          retryCount: 0,
        },
      },
    }),
    viteReact(),
    tailwindcss(),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-router"],
  },
  build: {
    outDir: "dist",
  },
});
