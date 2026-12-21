---
"@ftjs/element": patch
---

fix(element): 浮动标签布局移除居中类控件不必要的顶部内边距

- 默认 `checkbox` / `radio`、`switch`、`slider`、`rate` 的内容在控件高度内垂直居中，顶部没有占用标签位置，去掉 stacked-label 的 `padding-top: 8px`，避免搜索表单 grid 布局中该行被撑高 8px（32px → 40px）并与同排输入框错位
- `color-picker`、按钮样式或带边框的 `radio` / `checkbox`、带输入框的 `slider`、垂直 `slider` 以及 small 尺寸的 stacked 控件顶部会占用标签位置，仍保留 8px 内边距，避免标签与控件重叠
