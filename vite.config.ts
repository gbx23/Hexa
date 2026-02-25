import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
// import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    // Temporarily disabled PWA for Netlify testing
    // VitePWA({
    //   registerType: "autoUpdate",
    //   includeAssets: ["favicon.ico", "icon-192.png", "icon-512.png"],
    //   manifest: {
    //     name: "Hexa",
    //     short_name: "Hexa",
    //     description: "Hexa - ouça, descubra e compartilhe músicas",
    //     start_url: "/",
    //     display: "standalone",
    //     background_color: "#0a0a0a",
    //     theme_color: "#1db954",
    //     orientation: "portrait",
    //     icons: [
    //       { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
    //       { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    //     ],
    //   },
    //   workbox: {
    //     navigateFallbackDenylist: [/^\/~oauth/],
    //     runtimeCaching: [
    //       {
    //         urlPattern: /^https:\/\/.*supabase.*$/,
    //         handler: "NetworkFirst",
    //         options: { cacheName: "supabase-cache", expiration: { maxEntries: 50, maxAgeSeconds: 300 } },
    //       },
    //     ],
    //   },
    // }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "@tanstack/react-query"],
  },
  optimizeDeps: {
    include: ["react", "react-dom", "@tanstack/react-query"],
  },
}));
