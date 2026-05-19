import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Default 8765: Windows often blocks 8000 (Hyper-V reserved port range → WinError 10013).
// Use a high port if 8000/8765 are blocked (Windows Hyper-V / exclusions → WinError 10013).
const API_ORIGIN = process.env.VITE_API_ORIGIN ?? "http://127.0.0.1:12777";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: API_ORIGIN, changeOrigin: true },
      "/docs": { target: API_ORIGIN, changeOrigin: true },
      "/openapi.json": { target: API_ORIGIN, changeOrigin: true },
      "/redoc": { target: API_ORIGIN, changeOrigin: true },
    },
  },
});
