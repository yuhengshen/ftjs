# @ftjs/element

## 3.5.2

### Patch Changes

- [`59ea8ae`](https://github.com/yuhengshen/ftjs/commit/59ea8ae57afeb7cf87052da7cad2a139f2f801a9) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(element): 浮动标签样式按表单作用域隔离，兼容自定义容器包裹

  - `floating-label.css` 改用 `@scope (.ft-ele-form--floating) to (.el-form)` 限定作用域，遇到嵌套 `.el-form` 时停止
  - 修复外层表单的 `:focus-within`、`is-filled`、`is-error` 等状态串扰嵌套表单（如弹窗内 `FtEleVxeTable` 搜索表单）的标签、placeholder、范围分隔符与清空按钮样式
  - 作用域内保留后代匹配，兼容 `editRender` / 自定义组件在 `FtEleFormItem` 外再包一层布局容器的写法；聚焦类状态使用 `:where()` 保持低权重，校验失败时标签仍显示错误色
  - 每个表单项显式初始化 `--ft-ele-floating-label-inset: 12px`，嵌套浮动表单不再继承外层日期选择器 / 数字输入框的标签偏移量
  - 浏览器要求：`@scope` 需要 Chrome / Edge 118+、Safari 17.4+、Firefox 146+（最低要求由 `:has()` 的 Chrome 105 / Safari 15.4 / Firefox 121 提高）
  - 补充自定义容器、状态串扰、校验失败叠加展开态与控件适配样式的行为回归测试；测试环境 `happy-dom` 升级至 20 以支持 `@scope` 样式计算，仓库 Node.js 最低版本同步调整为 20

## 3.5.1

### Patch Changes

- [`78754b2`](https://github.com/yuhengshen/ftjs/commit/78754b28538980fee76904f6ae900403453e82c8) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(element,antd): 修复表格在小窗口下被压缩裁切的问题

  - `FtEleVxeTable` / `FtVxeTable` 在 `autoHeight` 模式下为表格容器设置 `min-height: minHeight`，外层容器支持纵向滚动
  - 窗口高度不足或搜索条件增多时，表格保持最小高度，由外层容器滚动查看；正常窗口仍自适应占满剩余高度
  - 补充 `FtEleVxeTable` 布局样式回归测试

## 3.5.0

### Minor Changes

- [`e0bf61b`](https://github.com/yuhengshen/ftjs/commit/e0bf61b33760f95d4fa6a656911d186d28cc51f9) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat(element): 支持通过列顶层的 `class` 和 `style` 设置单个表单项的样式

  - `FtEleForm` 和 `FtEleFormSearch` 在编辑态和查看态均将列样式应用到表单项根节点，支持 `ref`、`computed` 和 getter。
  - `column.style` 可覆盖搜索表单的默认跨列布局，`props.class` 和 `props.style` 仍只传给控件。

## 3.4.2

### Patch Changes

- [`79372f1`](https://github.com/yuhengshen/ftjs/commit/79372f135c58208b7040b1e4aca9e40d119bd482) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(element): 浮动标签布局移除居中类控件不必要的顶部内边距

  - 默认 `checkbox` / `radio`、`switch`、`slider`、`rate` 的内容在控件高度内垂直居中，顶部没有占用标签位置，去掉 stacked-label 的 `padding-top: 8px`，避免搜索表单 grid 布局中该行被撑高 8px（32px → 40px）并与同排输入框错位
  - `color-picker`、按钮样式或带边框的 `radio` / `checkbox`、带输入框的 `slider`、垂直 `slider` 以及 small 尺寸的 stacked 控件顶部会占用标签位置，仍保留 8px 内边距，避免标签与控件重叠

## 3.4.1

### Patch Changes

- [`f89aedb`](https://github.com/yuhengshen/ftjs/commit/f89aedba59ff78712ae63890aefd9d8537d3ab41) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(element): 修复 FtEleVxeTable 搜索组件实例未绑定导致 getSearchInfo/setFormData 失效

  - 模板中 `FtEleFormSearch` 的 ref 与 setup 变量名不一致（`ref="search"` vs `searchRef`），导致内部 `searchRef` 始终为 `null`
  - `getSearchInfo()` 之前固定返回 `{}`，现在能读取搜索表单当前值；`setFormData()` 也能正常写入
  - 补充回归测试：输入搜索条件与 `setFormData` 后可通过 `getSearchInfo()` 读到最新表单值

## 3.4.0

### Minor Changes

- [`bab5e5e`](https://github.com/yuhengshen/ftjs/commit/bab5e5e037cb9f72a1a82dc9f294592075610412) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 表单组件暴露 validate / submit 方法

  - `@ftjs/core`：新增 `FtFormValidateResult` 类型（`'valid' | 'invalid' | 'pending'`），供各适配器表单的 `validate` 使用
  - `@ftjs/element` / `@ftjs/antd` / `@ftjs/tdesign`：`FtEleForm` / `FtEleFormSearch` 等表单组件暴露 `validate()`（校验前/校验通过后检查 pending，返回 `valid | invalid | pending`，pending 时自动提示）与 `submit()`（与内置提交按钮走同一提交路径，支持 `internalFormProps` 的 `onFinish` / `onFinishFailed` / `onSubmit` 覆盖与 `scrollToFirstError`；`submit()` 会等待异步 `onSubmit` 完成，业务提交异常不会被当作校验失败，TDesign 以 `validateResult !== true` 判定校验失败），便于 `hide-footer` + 自定义按钮、多页签一次校验多个表单等场景复用内置提交逻辑
  - 三个适配器的 `@ftjs/core` peer 最低版本提升至 `^2.7.0`（依赖新增的 `FtFormValidateResult` 类型）

## 3.3.0

### Minor Changes

- [`c74221f`](https://github.com/yuhengshen/ftjs/commit/c74221f25956fb369dc30a6e9f39ea1899798633) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 表单支持登记进行中的异步任务（`useFormPending`），任务进行期间阻止提交并提示

  - `@ftjs/core`：`useForm` 新增 `isPending` / `beginPending` / `runWithPending`，并通过 `useFormInject` 暴露给表单内组件；新增 `useFormPending()`，在表单内任意组件中登记异步任务（支持嵌套计数、幂等结束）；`useFormInject` 显式提供 `undefined` 默认值，表单外复用组件不再产生 inject 警告
  - `@ftjs/element`：`FtEleForm` / `FtEleFormSearch` 暴露 `isPending`，提交前与校验通过后各检查一次进行中任务，存在时通过 `ElMessage.warning` 提示并跳过校验结果提交；locale 新增 `form.pending`（可选，缺省中文文案）
  - `@ftjs/antd` / `@ftjs/tdesign`：表单在原生 `submit` 捕获阶段拦截进行中任务（校验失败时也能提示且不会误提交），并保留校验完成后的二次检查；兼容旧版 `@ftjs/core`（未返回 `isPending` 时视为无进行中任务），暴露 `isPending`
  - `@ftjs/tdesign`：包装 `formInstance.submit`，pending 时在进入 TDesign 内部前拦截编程式提交，避免残留提交参数影响后续校验展示

## 3.2.1

### Patch Changes

- [`332786b`](https://github.com/yuhengshen/ftjs/commit/332786b8e02f4b81169e561efd7aff5e1b2cf95f) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(element): 优化浮动标签布局的逻辑聚焦状态

  - 日期/时间范围、选择器、级联、自动补全等弹层控件展开后，即使焦点在弹层内，标签也保持浮起、不重新显示 placeholder
  - 使用 `:where()` 保持聚焦规则权重，校验失败时标签仍显示错误色
  - `aria-expanded` 限定到触发元素本身，避免非 teleport 弹层内的树节点误触发标签浮起

## 3.2.0

### Minor Changes

- [`681bf44`](https://github.com/yuhengshen/ftjs/commit/681bf44d6612b4c4de4ef40bea4f804b9c9cb0e5) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat(element): 补齐表单能力，新增搜索表单与表格组件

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

## 3.1.0

### Minor Changes

- [`e53e895`](https://github.com/yuhengshen/ftjs/commit/e53e895e58a077a0118e70eaa8d47ca8589063c0) Thanks [@yuhengshen](https://github.com/yuhengshen)! - Add setFormData support for ftjs forms and expose the method on framework form instances and Antd vxe table search instances.

## 3.0.0

### Patch Changes

- Updated dependencies [[`4c355ba`](https://github.com/yuhengshen/ftjs/commit/4c355ba91dde43a12fe8d3dbc1d46c121cb845f8)]:
  - @ftjs/core@2.0.0

## 2.1.0

### Minor Changes

- [`9e48e3f`](https://github.com/yuhengshen/ftjs/commit/9e48e3f3ace524bea244b2479b219d0beda4e190) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 为表单视图模式添加统一样式类 ft-form-is-view

## 2.0.0

### Minor Changes

- [`93d143a`](https://github.com/yuhengshen/ftjs/commit/93d143a49c42978d206a87b96fe4031cca3395c6) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 国际化

### Patch Changes

- Updated dependencies [[`93d143a`](https://github.com/yuhengshen/ftjs/commit/93d143a49c42978d206a87b96fe4031cca3395c6)]:
  - @ftjs/core@1.3.0

## 1.2.1

### Patch Changes

- [`b35fd20`](https://github.com/yuhengshen/ftjs/commit/b35fd2021f0ebeb5a191b5adeadee81335b44381) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix: 修复MaybeRefOrFormGetter 类型

- Updated dependencies [[`b35fd20`](https://github.com/yuhengshen/ftjs/commit/b35fd2021f0ebeb5a191b5adeadee81335b44381)]:
  - @ftjs/core@1.2.1

## 1.2.0

### Minor Changes

- [`7a28aec`](https://github.com/yuhengshen/ftjs/commit/7a28aec78e2c27d88dbf97d859e2bae0e27cc1e2) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix: peerDependencies

## 1.1.0

### Minor Changes

- [#15](https://github.com/yuhengshen/ftjs/pull/15) [`bb710b7`](https://github.com/yuhengshen/ftjs/commit/bb710b7ef54c21a68853149a987a50a325d8ca9e) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: element-plus form 完成

- [`ea057ba`](https://github.com/yuhengshen/ftjs/commit/ea057ba95d0abe7e9bcc1b2e7ef0187e3cff3043) Thanks [@yuhengshen](https://github.com/yuhengshen)! - chore: update peerDependencies @ftjs/core1.2.0
