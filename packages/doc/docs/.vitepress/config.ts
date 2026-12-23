import { defineConfig } from "vitepress";
import vueJsx from "@vitejs/plugin-vue-jsx";
import { tabsMarkdownPlugin } from "vitepress-plugin-tabs";
import { npmCommandsMarkdownPlugin } from "vitepress-plugin-npm-commands";
import llmstxt from "vitepress-plugin-llms";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = fileURLToPath(import.meta.url);

const adapterPrefixes: Record<string, string> = {
  "/antd/": "@ftjs/antd",
  "/tdesign/": "@ftjs/tdesign",
  "/element/": "@ftjs/element",
};

export default defineConfig({
  srcExclude: ["**/shared/*.md"],
  vite: {
    plugins: [
      vueJsx(),
      llmstxt({
        sidebar: sidebar => {
          if (!sidebar || Array.isArray(sidebar)) return sidebar;
          return Object.entries(sidebar).flatMap(([prefix, sections]) => {
            const adapter = adapterPrefixes[prefix];
            if (!adapter) return sections;
            const items = Array.isArray(sections) ? sections : sections.items;
            const base = Array.isArray(sections) ? undefined : sections.base;
            return items.map(section => ({
              ...section,
              ...(base ? { base } : {}),
              text: section.text ? `${adapter} ${section.text}` : adapter,
            }));
          });
        },
      }),
    ],
    resolve: {
      alias: {
        "@ftjs/antd": path.resolve(__dirname, "../../../../antd/src/index.ts"),
        "@ftjs/tdesign": path.resolve(
          __dirname,
          "../../../../tdesign/src/index.ts",
        ),
        "@ftjs/element/vxe-table": path.resolve(
          __dirname,
          "../../../../element/src/vxe-table/index.ts",
        ),
        "@ftjs/element": path.resolve(
          __dirname,
          "../../../../element/src/index.ts",
        ),
      },
    },
  },
  title: "ftjs",
  description: "基于 Vue 3 的表格表单处理解决方案",
  lang: "zh-CN",
  lastUpdated: true,
  themeConfig: {
    logo: "/logo.png",
    nav: [
      { text: "指南", link: "/guide/getting-started" },
      {
        text: "适配器",
        items: [
          { text: "@ftjs/antd", link: "/antd/" },
          { text: "@ftjs/tdesign 🚧", link: "/tdesign/" },
          { text: "@ftjs/element", link: "/element/" },
          { text: "@ftjs/vant 🚧", link: "#" },
        ],
      },
    ],

    sidebar: {
      "/guide/": [
        {
          text: "开始",
          items: [
            { text: "快速开始", link: "/guide/getting-started" },
            { text: "适配器对比", link: "/guide/adapter-comparison" },
          ],
        },
        {
          text: "Core",
          items: [
            { text: "介绍", link: "/guide/core/introduction" },
            { text: "Form 列定义", link: "/guide/core/form/column" },
            {
              text: "Form 其他 Props",
              link: "/guide/core/form/props",
            },
            {
              text: "字段联动与监听",
              link: "/guide/core/form/control",
            },
            {
              text: "校验与提交",
              link: "/guide/core/form/validation",
            },
            {
              text: "数据与默认值",
              link: "/guide/core/form/data",
            },
            {
              text: "Table Props",
              link: "/guide/core/table/props",
            },
            {
              text: "表格使用指南",
              link: "/guide/core/table/usage",
            },
            {
              text: "自定义表单组件",
              link: "/guide/core/custom-component",
            },
            {
              text: "国际化",
              link: "/guide/core/locale",
            },
          ],
        },
        {
          text: "示例",
          items: [
            {
              text: "antd 示例",
              link: "/antd/examples/reset-to-default/",
            },
            {
              text: "element 示例",
              link: "/element/examples/custom-upload/",
            },
            {
              text: "tdesign 示例",
              link: "/tdesign/examples/custom-upload/",
            },
          ],
        },
        {
          text: "适配器",
          items: [
            { text: "@ftjs/antd", link: "/antd" },
            { text: "@ftjs/tdesign", link: "/tdesign" },
            { text: "@ftjs/element", link: "/element/" },
            { text: "@ftjs/vant 🚧", link: "#" },
          ],
        },
        {
          text: "其他",
          items: [{ text: "FAQ", link: "/guide/core/qa/" }],
        },
      ],
      "/antd/": [
        {
          text: "介绍",
          link: "/antd/",
        },
        {
          text: "表单",
          items: [
            { text: "FtAntdForm", link: "/antd/components/form/" },
            { text: "FtAntdFormSearch", link: "/antd/components/form-search/" },
          ],
        },
        {
          text: "表格",
          items: [{ text: "FtVxeTable", link: "/antd/components/vxe-table/" }],
        },
        {
          text: "表单示例",
          items: [
            {
              text: "国际化",
              link: "/antd/examples/locale/",
            },
            {
              text: "恢复默认值",
              link: "/antd/examples/reset-to-default/",
            },
            {
              text: "查看视图",
              link: "/antd/examples/is-view/",
            },
            {
              text: "字段联动",
              link: "/antd/examples/control/",
            },
            {
              text: "校验与提交",
              link: "/antd/examples/validation/",
            },
            {
              text: "图片上传",
              link: "/antd/examples/upload/",
            },
            {
              text: "格式化表单结果",
              link: "/antd/examples/format-get-form-data/",
            },
            {
              text: "自定义查看/编辑",
              link: "/antd/examples/custom-render/",
            },
            {
              text: "多字段拆分",
              link: "/antd/examples/fields/",
            },
            {
              text: "自定义表单项",
              link: "/antd/examples/custom-field/",
            },
            {
              text: "自定义组件注册",
              link: "/antd/components/custom/",
            },
          ],
        },
        {
          text: "表格示例",
          items: [
            {
              text: "表格编辑和校验",
              link: "/antd/examples/vxe-table-edit/",
            },
            {
              text: "表格表头分组",
              link: "/antd/examples/vxe-table-header-group/",
            },
            {
              text: "表格搜索与分页",
              link: "/antd/examples/vxe-table-search/",
            },
            {
              text: "表格自定义插槽",
              link: "/antd/examples/vxe-table-slot/",
            },
          ],
        },
      ],
      "/tdesign/": [
        {
          text: "介绍",
          link: "/tdesign/",
        },
        {
          text: "表单",
          items: [
            { text: "FtTdForm", link: "/tdesign/components/form/" },
            {
              text: "FtTdFormSearch",
              link: "/tdesign/components/form-search/",
            },
          ],
        },
        {
          text: "示例",
          items: [
            {
              text: "国际化",
              link: "/tdesign/examples/locale/",
            },
            {
              text: "恢复默认值",
              link: "/tdesign/examples/reset-to-default/",
            },
            {
              text: "查看视图",
              link: "/tdesign/examples/is-view/",
            },
            {
              text: "字段联动",
              link: "/tdesign/examples/control/",
            },
            {
              text: "校验与提交",
              link: "/tdesign/examples/validation/",
            },
            {
              text: "格式化表单结果",
              link: "/tdesign/examples/format-get-form-data/",
            },
            {
              text: "自定义查看/编辑",
              link: "/tdesign/examples/custom-render/",
            },
            {
              text: "多字段拆分",
              link: "/tdesign/examples/fields/",
            },
            {
              text: "搜索表单与配置",
              link: "/tdesign/examples/search-form/",
            },
            {
              text: "自定义组件 Upload",
              link: "/tdesign/examples/custom-upload/",
            },
          ],
        },
      ],
      "/element/": [
        {
          text: "介绍",
          link: "/element/",
        },
        {
          text: "表单",
          items: [
            { text: "FtEleForm", link: "/element/components/form/" },
            {
              text: "FtEleFormSearch",
              link: "/element/components/form-search/",
            },
          ],
        },
        {
          text: "表格",
          items: [
            { text: "FtEleVxeTable", link: "/element/components/table/" },
          ],
        },
        {
          text: "表单示例",
          items: [
            {
              text: "浮动标签",
              link: "/element/examples/floating-label/",
            },
            {
              text: "国际化",
              link: "/element/examples/locale/",
            },
            {
              text: "恢复默认值",
              link: "/element/examples/reset-to-default/",
            },
            {
              text: "查看视图",
              link: "/element/examples/is-view/",
            },
            {
              text: "字段联动",
              link: "/element/examples/control/",
            },
            {
              text: "校验与提交",
              link: "/element/examples/validation/",
            },
            {
              text: "格式化表单结果",
              link: "/element/examples/format-get-form-data/",
            },
            {
              text: "自定义查看/编辑",
              link: "/element/examples/custom-render/",
            },
            {
              text: "多字段拆分",
              link: "/element/examples/fields/",
            },
            {
              text: "自定义表单项",
              link: "/element/examples/custom-field/",
            },
            {
              text: "自定义组件 Upload",
              link: "/element/examples/custom-upload/",
            },
          ],
        },
        {
          text: "表格示例",
          items: [
            {
              text: "表格编辑和校验",
              link: "/element/examples/table-edit/",
            },
            {
              text: "表格表头分组",
              link: "/element/examples/table-header-group/",
            },
            {
              text: "表格搜索与分页",
              link: "/element/examples/table-search/",
            },
            {
              text: "表格自定义插槽",
              link: "/element/examples/table-slot/",
            },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/yuhengshen/ftjs" },
    ],

    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2025-present",
    },
    docFooter: {
      prev: "上一篇",
      next: "下一篇",
    },
    darkModeSwitchLabel: "外观",
    returnToTopLabel: "返回顶部",
    sidebarMenuLabel: "菜单",
    lastUpdatedText: "上次更新",
    editLink: {
      text: "在 GitHub 上编辑此页",
      pattern:
        "https://github.com/yuhengshen/ftjs/edit/main/packages/doc/docs/:path",
    },
    outline: {
      label: "本页内容",
    },
  },
  markdown: {
    config: md => {
      md.use(tabsMarkdownPlugin);
      md.use(npmCommandsMarkdownPlugin);
    },
  },
});
