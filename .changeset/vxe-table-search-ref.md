---
"@ftjs/element": patch
---

fix(element): 修复 FtEleVxeTable 搜索组件实例未绑定导致 getSearchInfo/setFormData 失效

- 模板中 `FtEleFormSearch` 的 ref 与 setup 变量名不一致（`ref="search"` vs `searchRef`），导致内部 `searchRef` 始终为 `null`
- `getSearchInfo()` 之前固定返回 `{}`，现在能读取搜索表单当前值；`setFormData()` 也能正常写入
- 补充回归测试：输入搜索条件与 `setFormData` 后可通过 `getSearchInfo()` 读到最新表单值
