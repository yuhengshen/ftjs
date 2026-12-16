---
"@ftjs/element": major
---

feat(element): 补齐表单能力并新增搜索表单与表格组件

### 修复

- 表单校验失效：`ElFormItem` 改用 `prop` 绑定校验字段，提交前先 `validate()`
- 提交事件未触发：确认按钮校验通过后才调用 `onSubmit(getFormData())`
- 回车提交未阻止表单默认行为，单输入框表单可能刷新页面

### 表单

- 补齐 `width`、`confirmText`、`resetText` 属性
- 新增列 `extra` 说明文字，`rules` 支持 `ref` / `computed` / `getter`
- 导出 `registerForm`、`defineFormItem`、`EleColumnBase` 等扩展能力，业务可注册自定义组件
- 新增 `labelMode="floating"` 浮动标签布局（Material Design 描边风格）：标签位于输入框内充当 placeholder，聚焦或有值时浮到输入框左上角骑在边框线上（背景遮罩形成缺口），输入框保持默认高度；无输入框的控件标签同样定位在左上角；搜索表单默认启用，`FtEleForm` 按需开启，查看态自动回退普通标签

### 新增 FtEleFormSearch

搜索、重置、loading、筛选项显隐、拖拽排序与缓存。

### 新增 FtEleVxeTable

基于 `vxe-table` 的 `VxeGrid`，支持虚拟滚动、搜索联动、分页、自适应高度、行内编辑与校验、分组表头、冻结列、列配置。

选择 `vxe-table` 而不是 `ElTableV2` 的原因：`ElTableV2` 的 `Column` 类型不支持 `children`，分组表头只能自己在 `#header` 插槽里算 span、用负 margin 模拟 `rowspan`，补偿代码量大且边界多（固定列分区、弹性列、表头对齐）。`vxe-table` 的分组表头、冻结列、行内编辑、列配置都是原生能力。

- 分组表头：列上 `children` 原生支持，无分组的列自动 `rowspan` 跨行居中，分组列自动 `colspan` 合并
- 冻结列：列上 `fixed: 'left' | 'right'`
- 行内编辑：列上 `edit`，内置 17 种 Element Plus 编辑组件；`registerEdit` 注册自定义组件（支持声明合并的 `RegisterEditMap`）
- 分组内的叶子列可正常编辑，校验规则按列 `field` 自动收集到 `editRules`
- 行内校验使用 vxe-table 的 `ValidatorRule`（`content` / `validator`），与表单的 Element Plus 规则区分
- 配置 `edit.field` 且与列 `field` 不同时，校验规则会自动重定向到编辑字段取值
- 列配置：工具栏默认展示「全屏」「列设置」，面板支持显隐 / 拖拽 / 冻结 / 持久化（传 `cache` 时启用）；`toolbarConfig` / `customConfig` 可覆盖
- 表格位于子入口 `@ftjs/element/vxe-table`，根入口只导出表单；构建产物自动注入样式导入（同时保留 `@ftjs/element/style.css` 导出兼容手动引入）；`vxe-table`、`vxe-pc-ui`、`xe-utils` 为可选 peer 依赖
- 分页默认渲染在 VxeGrid 内部，支持 `pager` / `loading` 自定义插槽

### 其他

- `vue-component-type-helpers` 移入 `dependencies`：构建后的声明文件直接引用它，使用方需要能解析到，否则类型提示会失效
- 内置表单组件不包含上传。上传涉及接口地址、鉴权、文件校验、回显等强业务逻辑，请参考文档通过 `defineFormItem` + `registerForm` 自行注册

### BREAKING CHANGE

- 原 `FtEleTable`（基于 `ElTableV2`）移除，由 `FtEleVxeTable` 取代。迁移要点：
  - 组件名 `FtEleTable` → `FtEleVxeTable`，类型 `FtEleTableProps` → `FtEleVxeTableProps`
  - 编辑状态改由 vxe 管理：`startEdit` / `saveEdit` / `cancelEdit` / `validateEdit` → 通过 `gridRef` 调用 `setEditRow` / `clearEdit` / `revertData` / `validate`
  - 列配置不再使用 `columnSettings` / `enableFixedSetting`，改用 `internalTableProps.toolbarConfig` + `customConfig`
  - `columnWidthMode` 移除，vxe 用 `width` / `minWidth` 自行控制
  - 表格入口从 `@ftjs/element` 改为 `@ftjs/element/vxe-table`，样式由构建产物自动注入
  - 行内编辑校验规则改为 vxe 的 `ValidatorRule`（`content` 而非 `message`，`validator` 接收 `{ cellValue }`）
  - `peerDependencies` 新增可选依赖 `vxe-table`、`vxe-pc-ui`、`xe-utils`
  - `@ftjs/core` 最低版本提升到 `^2.1.0`（表单使用 `setFormData`）
