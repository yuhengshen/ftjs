---
"@ftjs/element": minor
---

feat(element): 补齐表单能力，新增搜索表单与表格组件

### 修复

- 表单校验失效：`ElFormItem` 改用 `prop` 绑定校验字段，提交前先 `validate()`
- 提交事件未触发：确认按钮校验通过后才调用 `onSubmit(getFormData())`
- 回车提交未阻止表单默认行为，单输入框表单可能刷新页面

### 表单

- 补齐 `width`、`confirmText`、`resetText` 属性
- 新增列 `extra` 说明文字，`rules` 支持 `ref` / `computed` / `getter`
- 新增 `labelMode="floating"` 浮动标签布局（Material Design 描边风格）：空值时标签充当 placeholder，聚焦或有值时浮到输入框左上角；搜索表单默认开启，`FtEleForm` 按需开启，查看态自动回退普通标签
- 导出 `FtEleFormItem`、`defineFormItem`、`registerForm`、`useFormItemProps`、`useRules`、`EleColumnBase` 等扩展能力；内置表单组件不包含上传，可参考文档自行注册

### 新增 FtEleFormSearch

搜索、重置、loading、筛选项显隐、拖拽排序与缓存；默认浮动标签布局，默认列宽 240px，日期范围单列展示（`datetimerange` 占两列）。

### 新增 FtEleVxeTable（子入口 `@ftjs/element/vxe-table`）

基于 `vxe-table` 的 `VxeGrid`，支持虚拟滚动、搜索联动、分页、自适应高度、行内编辑与校验、分组表头、冻结列、列配置。

- 分组表头：列上 `children` 原生支持，无分组列自动 `rowspan` 居中
- 冻结列：列上 `fixed: 'left' | 'right'`
- 行内编辑：列上 `edit`，内置 17 种 Element Plus 编辑组件；`registerEdit` 注册自定义组件（支持声明合并的 `RegisterEditMap`）；校验规则使用 vxe 的 `ValidatorRule`，`edit.field` 与列 `field` 不同时规则自动重定向
- 列配置：工具栏默认展示「全屏」「列设置」，支持显隐 / 拖拽 / 冻结 / 持久化（传 `cache` 时启用）
- 分页默认渲染在 VxeGrid 内部，支持 `pager` / `loading` 自定义插槽

### 依赖与构建

- 新增子入口 `@ftjs/element/vxe-table`、样式导出 `@ftjs/element/style.css`（构建产物自动注入样式导入）
- `vxe-table`、`vxe-pc-ui`、`xe-utils` 为可选 peer 依赖；`@element-plus/icons-vue` 加入 peer 依赖；`@ftjs/core` 最低版本提升到 `^2.1.0`
- `vue-component-type-helpers` 移入 `dependencies`，确保构建后的声明文件可被使用方解析
