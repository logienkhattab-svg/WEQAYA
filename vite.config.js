import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: "/WEQAYA/",
    plugins: [react()],
    server: {
      proxy: {
        "/api/chat": {
          target: "https://generativelanguage.googleapis.com",
          changeOrigin: true,
          rewrite: () => "/v1beta/models/gemini-flash-latest:generateContent",
          headers: { "x-goog-api-key": env.GEMINI_API_KEY || "" },
        },
      },
    },
  };
});
