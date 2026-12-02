import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://vyotish.com",
  // Prerender by default. Horoscope detail routes opt into request-time rendering.
  output: "static",
  trailingSlash: "always",
  adapter: cloudflare({ imageService: "passthrough" }),
  server: { host: "127.0.0.1", port: 4321 },
  vite: {
    plugins: [tailwindcss()],
  },
});
