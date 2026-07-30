import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      "@/app": resolve(__dirname, "./src/app"),
      "@/components": resolve(__dirname, "./src/components"),
      "@/modules": resolve(__dirname, "./src/modules"),
      "@/shared": resolve(__dirname, "./src/shared"),
      "@/lib": resolve(__dirname, "./src/lib"),
      "@/server": resolve(__dirname, "./src/server"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    exclude: ["tests/e2e/**", "node_modules/**"],
  },
});
