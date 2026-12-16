---
"@ftjs/antd": patch
---

fix(antd): 修复 vxe 表格自定义插槽被通用插槽透传覆盖

- 通用插槽透传过滤掉已单独声明的 `pager` / `loading`，自定义 `pager` / `loading` 插槽可正常生效
- 转发列表改为基于 `useSlots()` 计算，动态新增的插槽也能正常透传
