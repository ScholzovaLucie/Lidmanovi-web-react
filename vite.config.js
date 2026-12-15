import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(() => ({
  plugins: [react()],
  build: { copyPublicDir: false },
  optimizeDeps: {
    include: ["react", "react-dom"],
  },
  server: {
    host: true,
    watch: process.env.VITE_USE_POLLING ? { usePolling: true, interval: 300 } : undefined,
  },
}));
