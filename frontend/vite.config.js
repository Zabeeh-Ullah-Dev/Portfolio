import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
const server = {
  port: 3000,
  host: "0.0.0.0",
  strictPort: true,
  proxy: { "/api": "http://127.0.0.1:4100" },
};
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server,
  preview: server,
});
