---
"@ftjs/element": patch
---

fix(element): 优化浮动标签布局的逻辑聚焦状态

- 日期/时间范围、选择器、级联、自动补全等弹层控件展开后，即使焦点在弹层内，标签也保持浮起、不重新显示 placeholder
- 使用 `:where()` 保持聚焦规则权重，校验失败时标签仍显示错误色
- `aria-expanded` 限定到触发元素本身，避免非 teleport 弹层内的树节点误触发标签浮起
