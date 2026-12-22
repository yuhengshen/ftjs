# 快速开始

## 特性

- 📦 组件开箱即用
- 🎨 自由扩展
- 💪 强大的类型支持，所有原组件的类型提示完美继承
- 🚀 高性能的数据更新

## 环境支持

- Vue 3.3+
- TypeScript >= 5.0.0

## 安装

安装（推荐）基础库：

```bash
npm i @ftjs/core // [!=npm auto]
```

按项目使用的 UI 库选择安装对应适配器：

```bash
# Ant Design Vue
npm i @ftjs/antd // [!=npm auto]

# Element Plus（表格需额外安装 vxe-table / vxe-pc-ui / xe-utils）
npm i @ftjs/element // [!=npm auto]

# TDesign Vue Next
npm i @ftjs/tdesign // [!=npm auto]
```

::: tip 表格依赖
`@ftjs/antd` 与 `@ftjs/element` 的表格组件基于 vxe-table 实现：

- `@ftjs/antd` 的 `FtVxeTable` 需要安装 `vxe-table`
- `@ftjs/element` 的 `FtEleVxeTable` 位于子入口 `@ftjs/element/vxe-table`，需要安装 `vxe-table`、`vxe-pc-ui`、`xe-utils`

:::

## 基础用法

以下示例基于 `@ftjs/antd`：

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

:::tabs

== 示例

<ClientOnly>
  <Demo />
</ClientOnly>

== 代码

<<< ./demo.vue
:::
