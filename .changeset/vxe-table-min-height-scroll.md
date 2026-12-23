---
"@ftjs/element": patch
"@ftjs/antd": patch
---

fix(element,antd): 修复表格在小窗口下被压缩裁切的问题

- `FtEleVxeTable` / `FtVxeTable` 在 `autoHeight` 模式下为表格容器设置 `min-height: minHeight`，外层容器支持纵向滚动
- 窗口高度不足或搜索条件增多时，表格保持最小高度，由外层容器滚动查看；正常窗口仍自适应占满剩余高度
- 补充 `FtEleVxeTable` 布局样式回归测试
