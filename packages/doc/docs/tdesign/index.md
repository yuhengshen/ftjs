# @ftjs/tdesign

> @ftjs/tdesign 是基于 @ftjs/core 的 TDesign Vue Next 适配器，提供了与 TDesign Vue Next 组件库的无缝集成。

::: info 按需使用
预制的 `FtTdForm`、`FtTdFormSearch` 可以按需使用，你也可以根据项目需求将特定组件源码拷贝一份自己去修改。得益于 treeshaking 机制，未使用的组件不会增加打包体积。
:::

## 简介

@ftjs/tdesign 是 ftjs 生态系统的一部分，它基于 @ftjs/core 核心库，为 TDesign Vue Next 组件库提供了适配实现。通过 @ftjs/tdesign，您可以使用 ftjs 的声明式 API 来快速构建基于 TDesign Vue Next 的表单，同时保持完整的类型安全和灵活的扩展能力。

## 特性

- 🚀 **完整适配 TDesign Vue Next 表单**：支持 TDesign Vue Next 的表单组件
- 🧩 **丰富的表单组件**：支持输入框、选择器、日期选择器、单选框等 17 种表单组件
- 📝 **完整的类型定义**：提供完整的 TypeScript 类型定义，确保类型安全
- 🔌 **可扩展性**：支持自定义组件和扩展现有组件

## 安装

```bash
npm i @ftjs/core @ftjs/tdesign // [!=npm auto]
```

## 组件列表

@ftjs/tdesign 当前提供以下核心组件：

| 组件名         | 说明         | 文档链接                                      |
| -------------- | ------------ | --------------------------------------------- |
| FtTdForm       | 基础表单组件 | [查看文档](./components/form/index.md)        |
| FtTdFormSearch | 搜索表单组件 | [查看文档](./components/form-search/index.md) |

::: warning 表格组件
TDesign 适配器的表格组件尚未提供（规划中）。如需表格能力，可以暂时使用 `@ftjs/antd` 或 `@ftjs/element` 的表格组件，或关注后续版本更新。
:::

## 注意事项

- 表单校验通过 TDesign `Form` 的 `rules` 完成，列定义中的 `rules` 会按字段收集后传给 `Form`
- 查看模式（`isView`）由各内置表单项渲染只读文本
- 可以通过 `defineFormItem` + `registerForm` 注册自定义表单组件，参见 [自定义组件 Upload](/tdesign/examples/custom-upload/)

## 版本要求

| 依赖               | 版本要求   | 原因                     |
| ------------------ | ---------- | ------------------------ |
| `vue`              | `>=3.3.0`  | 泛型组件等所需的最低版本 |
| `@ftjs/core`       | `^2.7.0`   | 核心表单能力             |
| `tdesign-vue-next` | `>=1.11.5` | 表单与搜索组件           |
