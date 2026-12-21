---
"@ftjs/element": minor
---

feat(element): 支持通过列顶层的 `class` 和 `style` 设置单个表单项的样式

- `FtEleForm` 和 `FtEleFormSearch` 在编辑态和查看态均将列样式应用到表单项根节点，支持 `ref`、`computed` 和 getter。
- `column.style` 可覆盖搜索表单的默认跨列布局，`props.class` 和 `props.style` 仍只传给控件。
