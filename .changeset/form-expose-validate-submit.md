---
"@ftjs/core": minor
"@ftjs/element": minor
"@ftjs/antd": minor
"@ftjs/tdesign": minor
---

feat: 表单组件暴露 validate / submit 方法

- `@ftjs/core`：新增 `FtFormValidateResult` 类型（`'valid' | 'invalid' | 'pending'`），供各适配器表单的 `validate` 使用
- `@ftjs/element` / `@ftjs/antd` / `@ftjs/tdesign`：`FtEleForm` / `FtEleFormSearch` 等表单组件暴露 `validate()`（校验前/校验通过后检查 pending，返回 `valid | invalid | pending`，pending 时自动提示）与 `submit()`（与内置提交按钮走同一提交路径，支持 `internalFormProps` 的 `onFinish` / `onFinishFailed` / `onSubmit` 覆盖与 `scrollToFirstError`；`submit()` 会等待异步 `onSubmit` 完成，业务提交异常不会被当作校验失败，TDesign 以 `validateResult !== true` 判定校验失败），便于 `hide-footer` + 自定义按钮、多页签一次校验多个表单等场景复用内置提交逻辑
- 三个适配器的 `@ftjs/core` peer 最低版本提升至 `^2.7.0`（依赖新增的 `FtFormValidateResult` 类型）
