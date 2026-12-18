---
"@ftjs/core": minor
"@ftjs/element": minor
"@ftjs/antd": minor
"@ftjs/tdesign": minor
---

feat: 表单支持登记进行中的异步任务（`useFormPending`），任务进行期间阻止提交并提示

- `@ftjs/core`：`useForm` 新增 `isPending` / `beginPending` / `runWithPending`，并通过 `useFormInject` 暴露给表单内组件；新增 `useFormPending()`，在表单内任意组件中登记异步任务（支持嵌套计数、幂等结束）；`useFormInject` 显式提供 `undefined` 默认值，表单外复用组件不再产生 inject 警告
- `@ftjs/element`：`FtEleForm` / `FtEleFormSearch` 暴露 `isPending`，提交前与校验通过后各检查一次进行中任务，存在时通过 `ElMessage.warning` 提示并跳过校验结果提交；locale 新增 `form.pending`（可选，缺省中文文案）
- `@ftjs/antd` / `@ftjs/tdesign`：表单在原生 `submit` 捕获阶段拦截进行中任务（校验失败时也能提示且不会误提交），并保留校验完成后的二次检查；兼容旧版 `@ftjs/core`（未返回 `isPending` 时视为无进行中任务），暴露 `isPending`
- `@ftjs/tdesign`：包装 `formInstance.submit`，pending 时在进入 TDesign 内部前拦截编程式提交，避免残留提交参数影响后续校验展示
