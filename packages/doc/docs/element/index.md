# @ftjs/element

> @ftjs/element 是基于 @ftjs/core 的 Element Plus 适配器，提供了与 Element Plus 组件库的无缝集成。

::: info 按需使用
预制的 `FtEleForm`、`FtEleFormSearch`、`FtEleTable` 可以按需使用，你也可以根据项目需求将特定组件源码拷贝一份自己去修改。得益于 treeshaking 机制，未使用的组件不会增加打包体积。
:::

## 简介

@ftjs/element 是 ftjs 生态系统的一部分，它基于 @ftjs/core 核心库，为 Element Plus 组件库提供了适配实现。通过 @ftjs/element，您可以使用 ftjs 的声明式 API 来快速构建基于 Element Plus 的表单和表格，同时保持完整的类型安全和灵活的扩展能力。

## 特性

- 🚀 **完整适配 Element Plus**：支持 Element Plus 的表单组件与虚拟表格
- 🧩 **丰富的表单组件**：支持输入框、选择器、日期选择器、单选框等 17 种表单组件
- 📋 **表格能力**：虚拟滚动、搜索联动、分页、行内编辑校验、列配置、分组表头
- 📝 **完整的类型定义**：提供完整的 TypeScript 类型定义，确保类型安全
- 🔌 **可扩展性**：支持自定义组件和扩展现有组件

## 安装

```bash
npm i @ftjs/core @ftjs/element // [!=npm auto]
```

## 组件列表

@ftjs/element 提供了以下核心组件：

| 组件名          | 说明         | 文档链接                                      |
| --------------- | ------------ | --------------------------------------------- |
| FtEleForm       | 基础表单组件 | [查看文档](./components/form/index.md)        |
| FtEleFormSearch | 搜索表单组件 | [查看文档](./components/form-search/index.md) |
| FtEleTable      | 虚拟表格组件 | [查看文档](./components/table/index.md)       |

## 注意事项

- `FtEleTable` 基于 Element Plus 的 `ElTableV2` 实现，官方仍将其标记为 Beta，升级 Element Plus 时需注意兼容性。
- 表单校验通过 `ElForm` 的 `rules` + `FormItem.prop` 完成，列定义中的 `rules` 支持传入 `ref` / `computed` / `getter`。

## 版本要求

| 依赖           | 版本要求   | 原因                                                             |
| -------------- | ---------- | ---------------------------------------------------------------- |
| `vue`          | `>=3.5.0`  | 表格使用 `useTemplateRef`                                        |
| `@ftjs/core`   | `>=2.5.0`  | 表格使用 `useTableColumnsCache`、`useTablePagination` 等新增 API |
| `element-plus` | `>=2.10.2` | 使用 `ElTableV2`、`ElAutoResizer` 等组件                         |
