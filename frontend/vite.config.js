import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/auth": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/loans": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/officer": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/customers": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
