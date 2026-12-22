# 格式化表单结果

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示 `formatGetFormData` 的用法，包括普通字段与 `fields` 拆分字段的上下文参数。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `formatGetFormData` 只在 `getFormData()` 时生效，不修改表单内部实际值
- 第二个参数 `ctx` 包含 `vals`（`fields` 原始值数组）、`formData`（完整表单数据）、`index`（当前字段索引）
- 示例中日期范围字段分别格式化为 `00:00:00` 和 `23:59:59`
- 更多说明见 [数据与默认值](/guide/core/form/data)
