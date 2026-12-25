---
"@ftjs/element": patch
---

fix(element): 浮动标签样式按表单作用域隔离，兼容自定义容器包裹

- `floating-label.css` 改用 `@scope (.ft-ele-form--floating) to (.el-form)` 限定作用域，遇到嵌套 `.el-form` 时停止
- 修复外层表单的 `:focus-within`、`is-filled`、`is-error` 等状态串扰嵌套表单（如弹窗内 `FtEleVxeTable` 搜索表单）的标签、placeholder、范围分隔符与清空按钮样式
- 作用域内保留后代匹配，兼容 `editRender` / 自定义组件在 `FtEleFormItem` 外再包一层布局容器的写法；聚焦类状态使用 `:where()` 保持低权重，校验失败时标签仍显示错误色
- 每个表单项显式初始化 `--ft-ele-floating-label-inset: 12px`，嵌套浮动表单不再继承外层日期选择器 / 数字输入框的标签偏移量
- 浏览器要求：`@scope` 需要 Chrome / Edge 118+、Safari 17.4+、Firefox 146+（最低要求由 `:has()` 的 Chrome 105 / Safari 15.4 / Firefox 121 提高）
- 补充自定义容器、状态串扰、校验失败叠加展开态与控件适配样式的行为回归测试；测试环境 `happy-dom` 升级至 20 以支持 `@scope` 样式计算，仓库 Node.js 最低版本同步调整为 20
