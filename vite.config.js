import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import { configDefaults } from "vitest/config";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Другий аргумент — тека з .env-файлами, третій знімає обмеження префіксом VITE_.
  const env = loadEnv(mode, ".", "");

  return {
    plugins: [react()],
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.js",
      globals: true,
      // Збирання .xlsx і цілих сторінок на завантаженому комп'ютері не вміщується у типові 5 секунд.
      testTimeout: 20_000,
      // Перший запуск Chrome на холодному комп'ютері CI триває довше за типові 10 секунд.
      hookTimeout: 60_000,
      // Перевірки доступності (axe) — окремий набір: `npm run test:a11y` (режим a11y).
      // Він відкриває Chrome і довший, тому в звичайний `npm test` не входить; у CI порушення ламає збірку.
      ...(mode === "e2e"
        ? // Наскрізні сценарії: зібрана панель у Chrome (`npm run build`, потім `npm run test:e2e`).
          { include: ["e2e/**/*.e2e.js"], environment: "node", setupFiles: [], fileParallelism: false }
        : mode === "a11y"
          ? { include: ["src/**/*.a11y.test.{js,jsx}"] }
          : { exclude: [...configDefaults.exclude, "src/**/*.a11y.test.{js,jsx}"] }),
    },
    server: {
      // Панель і API для браузера — одне походження, тож cookie працює так само,
      // як на одному домені на хостингу.
      proxy: {
        "/api": {
          target: env.API_PROXY_TARGET || "https://localhost:7062",
          changeOrigin: true,
          secure: false, // самопідписаний сертифікат розробки
          rewrite: (path) => path.replace(/^\/api/, ""),
          cookiePathRewrite: { "/auth": "/api/auth" },
        },
      },
    },
  };
});
