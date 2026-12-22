# 校验与提交

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示了内置校验规则、自定义异步校验以及通过实例方法 `validate()` / `submit()` 手动触发校验和提交。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `rules` 支持必填、长度、类型以及 `validator` 自定义校验（可返回 Promise）
- 表单实例暴露 `validate()`：返回 `'valid' | 'invalid' | 'pending'`
- 表单实例暴露 `submit()`：与内置提交按钮一致，校验通过后触发 `onSubmit(getFormData())`
- 更完整的说明见 [校验与提交](/guide/core/form/validation)
