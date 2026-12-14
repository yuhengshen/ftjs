---
"@ftjs/core": minor
---

feat(core): 新增表格列工具与分页 composable

为适配器实现表格能力提供公共基础，纯新增，不影响现有 API。

- `useTableColumnsCache`：统一表格列的显隐、排序与 localStorage 缓存，只存储与默认配置不一致的选项，与表单的列配置行为保持一致
- `flattenTableColumns`：展平分组列
- `getTableColumnsDepth`：计算分组表头层级
- `filterTableColumns`：按显隐与排序生成实际渲染的列，保留分组结构
- `useTablePagination`：统一分页状态，切换每页条数时自动回到第一页
