import { defineConfig } from "vite";
import vueJsx from "@vitejs/plugin-vue-jsx";
import dts from "vite-plugin-dts";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => {
  return {
    plugins: [
      vue(),
      vueJsx(),
      dts({
        exclude: ["vite.config.ts"],
      }),
    ],
    resolve:
      mode === "test"
        ? {
            alias: {
              // 测试直接使用 core 源码，避免依赖未构建的 dist
              "@ftjs/core": fileURLToPath(
                new URL("../core/src/index.ts", import.meta.url),
              ),
            },
          }
        : undefined,
    build: {
      emptyOutDir: true,
      minify: false,
      lib: {
        entry: "./src/index.ts",
        formats: ["es"],
        fileName: "index",
      },
      rollupOptions: {
        external: [
          "ant-design-vue",
          "@ant-design/icons-vue",
          "vue",
          "@ftjs/core",
          "dayjs",
          "vxe-table",
        ],
      },
    },
    test: {
      include: ["src/**/*.{test,spec}.{js,ts,jsx,tsx}"],
      environment: "happy-dom",
    },
  };
});
