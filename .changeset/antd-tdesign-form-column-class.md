---
"@ftjs/antd": minor
"@ftjs/tdesign": minor
---

feat: 支持通过列顶层的 `class` 设置单个表单项的样式

- `FtAntdForm`、`FtAntdFormSearch`、`FtTdForm`、`FtTdFormSearch` 在编辑态和查看态均将列 `class` 应用到表单项根节点，支持 `ref`、`computed` 和 getter。
- `column.props` 仍只透传给控件。
- 修复 Ant Design Vue `range-picker` 在查看态空值渲染时报错的问题。
