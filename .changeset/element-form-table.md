---
"@ftjs/element": major
---

feat(element): 补齐表单能力并新增搜索表单与虚拟表格

### 修复

- 表单校验失效：`ElFormItem` 改用 `prop` 绑定校验字段，提交前先 `validate()`
- 提交事件未触发：确认按钮校验通过后才调用 `onSubmit(getFormData())`
- 回车提交未阻止表单默认行为，单输入框表单可能刷新页面

### 表单

- 补齐 `width`、`confirmText`、`resetText` 属性
- 新增列 `extra` 说明文字，`rules` 支持 `ref` / `computed` / `getter`
- 导出 `registerForm`、`defineFormItem`、`EleColumnBase` 等扩展能力，业务可注册自定义组件

### 新增 FtEleFormSearch

搜索、重置、loading、筛选项显隐、拖拽排序与缓存。

### 新增 FtEleTable

基于 `ElTableV2` + `ElAutoResizer` + `ElPagination`，支持虚拟滚动、搜索联动、分页、自适应高度、行内编辑与校验、列配置、点击表头排序。

- 自定义渲染：`slots.default` / `slots.header` / `slots.edit` / `edit.slots.default`
- 自定义编辑类型：通过 `RegisterEditMap` 声明合并注册
- 行内编辑的校验使用常驻隐藏表单，虚拟滚动卸载单元格后校验依然生效；异步校验期间切换编辑行或修改数据会放弃本次保存
- `sort-change` 的 `order` 为 `undefined` 时表示取消排序，受控排序与后端排序都能同步该状态
- 分组表头仅支持定宽列；配置了 `flexGrow` / `flexShrink` / `minWidth` / `maxWidth` 时会自动降级为单层表头并给出警告，`headerHeight` 数组按实际可见层级收敛

### 其他

- `vue-component-type-helpers` 移入 `dependencies`：构建后的声明文件直接引用它，使用方需要能解析到，否则类型提示会失效
- 内置表单组件不包含上传。上传涉及接口地址、鉴权、文件校验、回显等强业务逻辑，请参考文档通过 `defineFormItem` + `registerForm` 自行注册

### BREAKING CHANGE

- `peerDependencies` 收窄：`vue` 提升到 `>=3.5.0`（表格使用 `useTemplateRef`），`@ftjs/core` 提升到 `>=2.5.0`（表格依赖 `useTableColumnsCache`、`useTablePagination` 等新增 API）。只升级本包而不升级 `@ftjs/core` 会在模块加载阶段报错。
