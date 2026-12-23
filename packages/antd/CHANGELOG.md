# @ftjs/antd

## 3.10.1

### Patch Changes

- [`78754b2`](https://github.com/yuhengshen/ftjs/commit/78754b28538980fee76904f6ae900403453e82c8) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(element,antd): 修复表格在小窗口下被压缩裁切的问题

  - `FtEleVxeTable` / `FtVxeTable` 在 `autoHeight` 模式下为表格容器设置 `min-height: minHeight`，外层容器支持纵向滚动
  - 窗口高度不足或搜索条件增多时，表格保持最小高度，由外层容器滚动查看；正常窗口仍自适应占满剩余高度
  - 补充 `FtEleVxeTable` 布局样式回归测试

## 3.10.0

### Minor Changes

- [`2983b35`](https://github.com/yuhengshen/ftjs/commit/2983b350687eded6320601644ed1de2b7f4e28f6) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 支持通过列顶层的 `class` 设置单个表单项的样式

  - `FtAntdForm`、`FtAntdFormSearch`、`FtTdForm`、`FtTdFormSearch` 在编辑态和查看态均将列 `class` 应用到表单项根节点，支持 `ref`、`computed` 和 getter。
  - `column.props` 仍只透传给控件。
  - 修复 Ant Design Vue `range-picker` 在查看态空值渲染时报错的问题。

## 3.9.0

### Minor Changes

- [`bab5e5e`](https://github.com/yuhengshen/ftjs/commit/bab5e5e037cb9f72a1a82dc9f294592075610412) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 表单组件暴露 validate / submit 方法

  - `@ftjs/core`：新增 `FtFormValidateResult` 类型（`'valid' | 'invalid' | 'pending'`），供各适配器表单的 `validate` 使用
  - `@ftjs/element` / `@ftjs/antd` / `@ftjs/tdesign`：`FtEleForm` / `FtEleFormSearch` 等表单组件暴露 `validate()`（校验前/校验通过后检查 pending，返回 `valid | invalid | pending`，pending 时自动提示）与 `submit()`（与内置提交按钮走同一提交路径，支持 `internalFormProps` 的 `onFinish` / `onFinishFailed` / `onSubmit` 覆盖与 `scrollToFirstError`；`submit()` 会等待异步 `onSubmit` 完成，业务提交异常不会被当作校验失败，TDesign 以 `validateResult !== true` 判定校验失败），便于 `hide-footer` + 自定义按钮、多页签一次校验多个表单等场景复用内置提交逻辑
  - 三个适配器的 `@ftjs/core` peer 最低版本提升至 `^2.7.0`（依赖新增的 `FtFormValidateResult` 类型）

## 3.8.0

### Minor Changes

- [`c74221f`](https://github.com/yuhengshen/ftjs/commit/c74221f25956fb369dc30a6e9f39ea1899798633) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 表单支持登记进行中的异步任务（`useFormPending`），任务进行期间阻止提交并提示

  - `@ftjs/core`：`useForm` 新增 `isPending` / `beginPending` / `runWithPending`，并通过 `useFormInject` 暴露给表单内组件；新增 `useFormPending()`，在表单内任意组件中登记异步任务（支持嵌套计数、幂等结束）；`useFormInject` 显式提供 `undefined` 默认值，表单外复用组件不再产生 inject 警告
  - `@ftjs/element`：`FtEleForm` / `FtEleFormSearch` 暴露 `isPending`，提交前与校验通过后各检查一次进行中任务，存在时通过 `ElMessage.warning` 提示并跳过校验结果提交；locale 新增 `form.pending`（可选，缺省中文文案）
  - `@ftjs/antd` / `@ftjs/tdesign`：表单在原生 `submit` 捕获阶段拦截进行中任务（校验失败时也能提示且不会误提交），并保留校验完成后的二次检查；兼容旧版 `@ftjs/core`（未返回 `isPending` 时视为无进行中任务），暴露 `isPending`
  - `@ftjs/tdesign`：包装 `formInstance.submit`，pending 时在进入 TDesign 内部前拦截编程式提交，避免残留提交参数影响后续校验展示

## 3.7.1

### Patch Changes

- [`c607c57`](https://github.com/yuhengshen/ftjs/commit/c607c57e323b6f0840b74af3ac8e44676ebc70a1) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(antd): 修复 vxe 表格自定义插槽被通用插槽透传覆盖

  - 通用插槽透传过滤掉已单独声明的 `pager` / `loading`，自定义 `pager` / `loading` 插槽可正常生效
  - 转发列表改为基于 `useSlots()` 计算，动态新增的插槽也能正常透传

## 3.7.0

### Minor Changes

- [`284ed4c`](https://github.com/yuhengshen/ftjs/commit/284ed4c5b62649802dc891f01596d169693d8659) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 表单列支持配置 extra，在表单项下方渲染说明文字（透传 Form.Item 的 extra），全部内置表单类型生效

## 3.6.2

### Patch Changes

- [`e297fb0`](https://github.com/yuhengshen/ftjs/commit/e297fb0a88eafea8bc2bc31934181725a180d33f) Thanks [@yuhengshen](https://github.com/yuhengshen)! - FtVxeTable 的 loading 状态传递到 FtAntdFormSearch 查询按钮，loading 时按钮显示加载动画并防止重复提交

## 3.6.1

### Patch Changes

- [`e60e698`](https://github.com/yuhengshen/ftjs/commit/e60e6982377d20cf1e72c35b8431782d6a9a36c1) Thanks [@yuhengshen](https://github.com/yuhengshen)! - FtVxeTable 的 loading 状态传递到 FtAntdFormSearch 查询按钮，loading 时按钮 disabled 防止重复提交

## 3.6.0

### Minor Changes

- [`b92570d`](https://github.com/yuhengshen/ftjs/commit/b92570d8ce09216bd7606fad3195eaaea38f10ba) Thanks [@yuhengshen](https://github.com/yuhengshen)! - 为 `FtVxeTable` 的 `onSearch` 回调新增 `trigger` 参数，支持区分搜索触发类型：

  - `init` — 组件初始化时的搜索
  - `refresh` — 手动调用 `refresh()` 触发的搜索
  - `pagination` — 分页切换触发的搜索

## 3.5.0

### Minor Changes

- [#45](https://github.com/yuhengshen/ftjs/pull/45) [`6f466f5`](https://github.com/yuhengshen/ftjs/commit/6f466f5daed59bd090d0f07f46e37cff1142ccce) Thanks [@yuhengshen](https://github.com/yuhengshen)! - 为 vxe-table 的列编辑功能添加 date-picker（日期选择器）类型支持

## 3.4.0

### Minor Changes

- [`e53e895`](https://github.com/yuhengshen/ftjs/commit/e53e895e58a077a0118e70eaa8d47ca8589063c0) Thanks [@yuhengshen](https://github.com/yuhengshen)! - Add setFormData support for ftjs forms and expose the method on framework form instances and Antd vxe table search instances.

## 3.3.0

### Minor Changes

- [`3a78c40`](https://github.com/yuhengshen/ftjs/commit/3a78c40db36aea22c23f4f2af727ecee0f22113d) Thanks [@yuhengshen](https://github.com/yuhengshen)! - add modalZIndex prop to FtAntdFormSearchProps for customizable modal z-index

## 3.2.3

### Patch Changes

- [#41](https://github.com/yuhengshen/ftjs/pull/41) [`5b84d21`](https://github.com/yuhengshen/ftjs/commit/5b84d214fd885d52eb4c922d735acae6457b09a9) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Change `ft-vxe-table` auto-height container overflow from `clip` to `auto`.

## 3.2.2

### Patch Changes

- [#39](https://github.com/yuhengshen/ftjs/pull/39) [`f5dacd8`](https://github.com/yuhengshen/ftjs/commit/f5dacd8ce4488f6fe22793f4e34896472d8ac275) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix: set overflow to 'clip' on vxe-table container to prevent layout overflow when autoHeight is enabled

## 3.2.1

### Patch Changes

- [#33](https://github.com/yuhengshen/ftjs/pull/33) [`8b80c6c`](https://github.com/yuhengshen/ftjs/commit/8b80c6c872b278f301abae20887dc0c4e6df6b8d) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Show the localized pagination total in the antd VXE table and hide the total text when `total` is missing or `0`.

## 3.2.0

### Minor Changes

- [`3c4a798`](https://github.com/yuhengshen/ftjs/commit/3c4a798d0736c18bc69db943512e5934d929030e) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: add badge to display unchecked count in form search components

## 3.1.1

### Patch Changes

- [`8f2d523`](https://github.com/yuhengshen/ftjs/commit/8f2d5233a21cf493224e1fc7479374e20c335821) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix: update field name handling in Cascader component

## 3.1.0

### Minor Changes

- [`00aa4ae`](https://github.com/yuhengshen/ftjs/commit/00aa4ae4aa03c4b671fefdf49a6e2874a7e322ba) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: export useFormItemProps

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

## 1.4.0

### Minor Changes

- [#22](https://github.com/yuhengshen/ftjs/pull/22) [`afe2f3b`](https://github.com/yuhengshen/ftjs/commit/afe2f3b4bca4fd776a3033128fcc2c9df0038df5) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 添加自动完成和级联选择功能到表格编辑

### Patch Changes

- [#22](https://github.com/yuhengshen/ftjs/pull/22) [`0ffceb4`](https://github.com/yuhengshen/ftjs/commit/0ffceb4d37fccbce819d0b3921b50f5425c7b596) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 添加 `confirmText` 和 `resetText` 属性用于自定义表单提交和重置按钮文本

## 1.3.0

### Minor Changes

- [`79fcb1a`](https://github.com/yuhengshen/ftjs/commit/79fcb1a238995799360f3c7eeb22f48bc2d61024) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 实现表头的分组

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

- [`ea057ba`](https://github.com/yuhengshen/ftjs/commit/ea057ba95d0abe7e9bcc1b2e7ef0187e3cff3043) Thanks [@yuhengshen](https://github.com/yuhengshen)! - chore: update peerDependencies @ftjs/core1.2.0

## 1.0.0

### Patch Changes

- Updated dependencies [[`665f563`](https://github.com/yuhengshen/ftjs/commit/665f563d8f0e51644684650c7988771204527118)]:
  - @ftjs/core@1.1.0
