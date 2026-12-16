# @ftjs/element

> @ftjs/element 是基于 @ftjs/core 的 Element Plus 适配器，提供了与 Element Plus 组件库的无缝集成。

::: info 按需使用
预制的 `FtEleForm`、`FtEleFormSearch`、`FtEleVxeTable` 可以按需使用，你也可以根据项目需求将特定组件源码拷贝一份自己去修改。得益于 treeshaking 机制，未使用的组件不会增加打包体积。
:::

## 简介

@ftjs/element 是 ftjs 生态系统的一部分，它基于 @ftjs/core 核心库，为 Element Plus 组件库提供了适配实现。通过 @ftjs/element，您可以使用 ftjs 的声明式 API 来快速构建基于 Element Plus 的表单和表格，同时保持完整的类型安全和灵活的扩展能力。

## 特性

- 🚀 **完整适配 Element Plus**：支持 Element Plus 表单组件与基于 vxe-table 的表格
- 🧩 **丰富的表单组件**：支持输入框、选择器、日期选择器、单选框等 17 种表单组件
- 📋 **表格能力**：虚拟滚动、搜索联动、分页、行内编辑校验、列配置、分组表头（表格为独立子入口 `@ftjs/element/vxe-table`）
- 📝 **完整的类型定义**：提供完整的 TypeScript 类型定义，确保类型安全
- 🔌 **可扩展性**：支持自定义组件和扩展现有组件

## 安装

```bash
npm i @ftjs/core @ftjs/element // [!=npm auto]
```

使用表格 `FtEleVxeTable` 时额外安装 `vxe-table`、`vxe-pc-ui`、`xe-utils`，并引入样式：

```ts
import "@ftjs/element/style.css";
```

## 组件列表

@ftjs/element 提供了以下核心组件：

| 组件名          | 说明                       | 文档链接                                      |
| --------------- | -------------------------- | --------------------------------------------- |
| FtEleForm       | 基础表单组件               | [查看文档](./components/form/index.md)        |
| FtEleFormSearch | 搜索表单组件               | [查看文档](./components/form-search/index.md) |
| FtEleVxeTable   | 表格组件（基于 vxe-table） | [查看文档](./components/table/index.md)       |

## 注意事项

- `FtEleVxeTable` 位于子入口 `@ftjs/element/vxe-table`，基于 `vxe-table` 实现，需额外安装 `vxe-table`、`vxe-pc-ui`、`xe-utils`，并引入 `@ftjs/element/style.css`。表单部分不依赖 vxe。
- 表单校验通过 `ElForm` 的 `rules` + `FormItem.prop` 完成，列定义中的 `rules` 支持传入 `ref` / `computed` / `getter`。
- 行内编辑的校验由 vxe-table 负责，使用 vxe 的 `ValidatorRule`（`content` / `validator`），与表单的 Element Plus 规则区分。

## 版本要求

| 依赖           | 版本要求           | 原因                                        |
| -------------- | ------------------ | ------------------------------------------- |
| `vue`          | `>=3.3.0`          | 泛型组件等所需的最低版本                    |
| `@ftjs/core`   | `^2.1.0`           | 核心表单能力（含 `setFormData`）            |
| `element-plus` | `>=2.10.2`         | 表单与搜索组件                              |
| `vxe-table`    | `>=4.11.0`（可选） | 仅表格子入口 `@ftjs/element/vxe-table` 需要 |
| `vxe-pc-ui`    | `>=4.3.0`（可选）  | 仅表格子入口需要                            |
| `xe-utils`     | `>=3.5.0`（可选）  | 仅表格子入口需要                            |
