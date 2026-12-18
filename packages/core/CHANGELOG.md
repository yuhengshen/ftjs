# @ftjs/core

## 2.7.0

### Minor Changes

- [`bab5e5e`](https://github.com/yuhengshen/ftjs/commit/bab5e5e037cb9f72a1a82dc9f294592075610412) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 表单组件暴露 validate / submit 方法

  - `@ftjs/core`：新增 `FtFormValidateResult` 类型（`'valid' | 'invalid' | 'pending'`），供各适配器表单的 `validate` 使用
  - `@ftjs/element` / `@ftjs/antd` / `@ftjs/tdesign`：`FtEleForm` / `FtEleFormSearch` 等表单组件暴露 `validate()`（校验前/校验通过后检查 pending，返回 `valid | invalid | pending`，pending 时自动提示）与 `submit()`（与内置提交按钮走同一提交路径，支持 `internalFormProps` 的 `onFinish` / `onFinishFailed` / `onSubmit` 覆盖与 `scrollToFirstError`；`submit()` 会等待异步 `onSubmit` 完成，业务提交异常不会被当作校验失败，TDesign 以 `validateResult !== true` 判定校验失败），便于 `hide-footer` + 自定义按钮、多页签一次校验多个表单等场景复用内置提交逻辑
  - 三个适配器的 `@ftjs/core` peer 最低版本提升至 `^2.7.0`（依赖新增的 `FtFormValidateResult` 类型）

## 2.6.0

### Minor Changes

- [`c74221f`](https://github.com/yuhengshen/ftjs/commit/c74221f25956fb369dc30a6e9f39ea1899798633) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 表单支持登记进行中的异步任务（`useFormPending`），任务进行期间阻止提交并提示

  - `@ftjs/core`：`useForm` 新增 `isPending` / `beginPending` / `runWithPending`，并通过 `useFormInject` 暴露给表单内组件；新增 `useFormPending()`，在表单内任意组件中登记异步任务（支持嵌套计数、幂等结束）；`useFormInject` 显式提供 `undefined` 默认值，表单外复用组件不再产生 inject 警告
  - `@ftjs/element`：`FtEleForm` / `FtEleFormSearch` 暴露 `isPending`，提交前与校验通过后各检查一次进行中任务，存在时通过 `ElMessage.warning` 提示并跳过校验结果提交；locale 新增 `form.pending`（可选，缺省中文文案）
  - `@ftjs/antd` / `@ftjs/tdesign`：表单在原生 `submit` 捕获阶段拦截进行中任务（校验失败时也能提示且不会误提交），并保留校验完成后的二次检查；兼容旧版 `@ftjs/core`（未返回 `isPending` 时视为无进行中任务），暴露 `isPending`
  - `@ftjs/tdesign`：包装 `formInstance.submit`，pending 时在进入 TDesign 内部前拦截编程式提交，避免残留提交参数影响后续校验展示

## 2.5.0

### Minor Changes

- [`a89faa4`](https://github.com/yuhengshen/ftjs/commit/a89faa49316593a887ac295f1830be061702ed3c) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat(core): 语言包搜索配置新增取消文案

  - `searchSettings.cancel`：列配置面板「取消」按钮文案（可选，保持自定义语言包兼容）

## 2.4.0

### Minor Changes

- [`52a7c9d`](https://github.com/yuhengshen/ftjs/commit/52a7c9d2bc8427c142367d3bac73b81764738d74) Thanks [@yuhengshen](https://github.com/yuhengshen)! - form: 新增 `cascadeControl` 属性到 `FtFormColumnBase`，支持 control 链的级联隐藏。当某个字段被 control 隐藏时，默认会级联隐藏该字段所控制的目标字段，可通过 `cascadeControl: false` 关闭此行为

## 2.3.0

### Minor Changes

- [`5e34107`](https://github.com/yuhengshen/ftjs/commit/5e34107ceba4031723f5b432f1b16ed7dbdfdb39) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: `formatGetFormData` 新增第二个参数 `ctx`，支持获取 `fields` 拆分的原始值数组、完整表单数据和当前字段索引

  ```ts
  // 之前
  formatGetFormData?: (val: any) => any;

  // 之后
  formatGetFormData?: (val: any, ctx: { vals: any[]; formData: F; index: number }) => any;
  ```

  - `ctx.vals` - 对于 `fields` 拆分的列，传递所有字段的原始值数组
  - `ctx.formData` - 全部的表单数据
  - `ctx.index` - 当前字段在 `fields` 中的索引

## 2.2.0

### Minor Changes

- [`7b21890`](https://github.com/yuhengshen/ftjs/commit/7b218903f940a3e8307bd85897f916c446f54a48) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: `formatGetFormData` 新增第二个参数 `ctx`，支持获取 `fields` 拆分的原始值数组和完整表单数据

  ```ts
  // 之前
  formatGetFormData?: (val: any) => any;

  // 之后
  formatGetFormData?: (val: any, ctx: { vals: any[]; formData: F }) => any;
  ```

  - `ctx.vals` - 对于 `fields` 拆分的列，传递所有字段的原始值数组
  - `ctx.formData` - 全部的表单数据

## 2.1.0

### Minor Changes

- [`e53e895`](https://github.com/yuhengshen/ftjs/commit/e53e895e58a077a0118e70eaa8d47ca8589063c0) Thanks [@yuhengshen](https://github.com/yuhengshen)! - Add setFormData support for ftjs forms and expose the method on framework form instances and Antd vxe table search instances.

## 2.0.2

### Patch Changes

- [#37](https://github.com/yuhengshen/ftjs/pull/37) [`22afab4`](https://github.com/yuhengshen/ftjs/commit/22afab4824310609b870cc99dfd6c4d928e37fb9) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix initial form column ordering when a column defines both `field` and `fields` by using the resolved field key consistently during sort initialization.

## 2.0.1

### Patch Changes

- [#35](https://github.com/yuhengshen/ftjs/pull/35) [`8b984fb`](https://github.com/yuhengshen/ftjs/commit/8b984fb1ad142088a3af6414d5e103a0c0082e8b) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Prepare a patch release for `@ftjs/core`.

## 2.0.0

### Major Changes

- [`4c355ba`](https://github.com/yuhengshen/ftjs/commit/4c355ba91dde43a12fe8d3dbc1d46c121cb845f8) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: update field type to allow prefixed string values in FtFormColumnBase

## 1.3.1

### Patch Changes

- [`f2793ca`](https://github.com/yuhengshen/ftjs/commit/f2793cae978af3f38d07ead8eec499268c4c26f8) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix: props 可以是 readonly computed

## 1.3.0

### Minor Changes

- [`93d143a`](https://github.com/yuhengshen/ftjs/commit/93d143a49c42978d206a87b96fe4031cca3395c6) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 国际化

## 1.2.2

### Patch Changes

- [`dbae3a7`](https://github.com/yuhengshen/ftjs/commit/dbae3a794bb521a9ee6c1ddb2aa602d15be77b50) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix: formData 引用变化时内部状态不同步的问题

## 1.2.1

### Patch Changes

- [`b35fd20`](https://github.com/yuhengshen/ftjs/commit/b35fd2021f0ebeb5a191b5adeadee81335b44381) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix: 修复MaybeRefOrFormGetter 类型

## 1.2.0

### Minor Changes

- [#15](https://github.com/yuhengshen/ftjs/pull/15) [`18ace3e`](https://github.com/yuhengshen/ftjs/commit/18ace3e4c40fcc75f852b86d9a856025ed496378) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: hide isView 支持函数模式，参数为FormData
  feat: value 重命名为 defaultValue，以表明其为默认值

## 1.1.1

### Patch Changes

- [`c845e58`](https://github.com/yuhengshen/ftjs/commit/c845e58c84500d7e64ca779d093b86bd4ec37d07) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(core): 修复在观察多个字段时的值传递逻辑

## 1.1.0

### Minor Changes

- [`665f563`](https://github.com/yuhengshen/ftjs/commit/665f563d8f0e51644684650c7988771204527118) Thanks [@yuhengshen](https://github.com/yuhengshen)! - feat: 在 useForm 中支持多个字段的观察，优化字段显示逻辑

## 0.5.7

### Patch Changes

- [#7](https://github.com/yuhengshen/ftjs/pull/7) [`59133e6`](https://github.com/yuhengshen/ftjs/commit/59133e616f883eec3609d82a31c08f1582b5d82d) Thanks [@yuhengshen](https://github.com/yuhengshen)! - fix(core): 使用 getField 函数获取字段
