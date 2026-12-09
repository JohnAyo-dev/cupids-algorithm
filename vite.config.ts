import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Only variables prefixed VITE_ are exposed to the browser bundle.
// Never prefix a secret with VITE_.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
});
