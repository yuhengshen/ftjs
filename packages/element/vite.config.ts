import { defineConfig } from "vite";
import vueJsx from "@vitejs/plugin-vue-jsx";
import dts from "vite-plugin-dts";
import vue from "@vitejs/plugin-vue";
import { libInjectCss } from "vite-plugin-lib-inject-css";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => {
  const isTest = mode === "test";

  return {
    plugins: [
      vue(),
      vueJsx(),
      // 构建产物自动注入 CSS 导入，使用方无需手动引入 style.css
      !isTest && libInjectCss(),
      // 测试时不生成类型声明
      !isTest &&
        dts({
          // tsconfig 中的 paths 会让 dts 把 core 源码纳入编译，
          // 这里固定 entryRoot 并禁用 path 到 alias 的转换，保证产物落在 dist/ 下
          entryRoot: "src",
          pathsToAliases: false,
          exclude: [
            "vite.config.ts",
            "src/**/*.spec.ts",
            "src/**/*.spec-d.ts",
            "src/test-setup.ts",
          ],
        }),
    ],
    resolve: isTest
      ? {
          alias: {
            // 直接使用 core 源码，避免测试依赖未构建的 dist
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
        // 拆成两个入口：根入口只导出表单，避免使用表单时解析 vxe-table
        entry: {
          index: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
          "vxe-table/index": fileURLToPath(
            new URL("./src/vxe-table/index.ts", import.meta.url),
          ),
        },
        formats: ["es"],
        fileName: (_format, entryName) => `${entryName}.js`,
        cssFileName: "index",
      },
      rollupOptions: {
        // 保留 ./style.css 导出兼容手动引入，统一输出为 index.css
        output: {
          assetFileNames: assetInfo =>
            assetInfo.names?.some(name => name.endsWith(".css"))
              ? "index.css"
              : "assets/[name][extname]",
        },
        external: [
          "vue",
          "@ftjs/core",
          "dayjs",
          "element-plus",
          "vxe-table",
          "vxe-pc-ui",
          "xe-utils",
        ],
      },
    },
    test: {
      include: ["src/**/*.{test,spec}.{js,ts,jsx,tsx}"],
      environment: "happy-dom",
      setupFiles: ["src/test-setup.ts"],
      server: {
        deps: {
          inline: ["element-plus", "vxe-table"],
        },
      },
    },
  };
});
