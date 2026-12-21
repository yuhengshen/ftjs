# @ftjs/tdesign

## 3.5.0

### Minor Changes

- [`2983b35`](https://github.com/yuhengshen/ftjs/commit/2983b350687eded6320601644ed1de2b7f4e28f6) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 支持通过列顶层的 `class` 设置单个表单项的样式

  - `FtAntdForm`、`FtAntdFormSearch`、`FtTdForm`、`FtTdFormSearch` 在编辑态和查看态均将列 `class` 应用到表单项根节点，支持 `ref`、`computed` 和 getter。
  - `column.props` 仍只透传给控件。
  - 修复 Ant Design Vue `range-picker` 在查看态空值渲染时报错的问题。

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

## 3.2.0

### Minor Changes

- [`e53e895`](https://github.com/yuhengshen/ftjs/commit/e53e895e58a077a0118e70eaa8d47ca8589063c0) Thanks [@yuhengshen](https://github.com/yuhengshen)! - Add setFormData support for ftjs forms and expose the method on framework form instances and Antd vxe table search instances.

## 3.1.0

### Minor Changes

- [`3c4a798`](https://github.com/yuhengshen/ftjs/commit/3c4a798d0736c18bc69db943512e5934d929030e) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: add badge to display unchecked count in form search components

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

- [`ea057ba`](https://github.com/yuhengshen/ftjs/commit/ea057ba95d0abe7e9bcc1b2e7ef0187e3cff3043) Thanks [@yuhengshen](https://github.com/yuhengshen)! - chore: update peerDependencies @ftjs/core1.2.0
