import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5174,
    proxy: {
      "/api": {
        target: "http://localhost:5062",
        changeOrigin: true,
        secure: false,
      },
    },
  },

  plugins: [
    react(),

    VitePWA({
      registerType: "prompt",

      devOptions: {
        enabled: false,
      },

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,webp,woff2}",
        ],
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },

      manifest: {
        id: "/",
        name: "Ágil PDV - Caixa e Gestão",
        short_name: "Ágil PDV",
        description:
          "Sistema de ponto de venda e gestão comercial.",

        theme_color: "#0f1115",

        display: "standalone",
        start_url: "/",
        scope: "/",
        lang: "pt-BR",
        background_color: "#0f1115",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "/pwa-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});