# 多字段拆分（fields）

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何通过 `fields` 将日期范围控件返回的数组拆分为多个表单字段，以及使用 `-` 忽略多余的值。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `fields: ["startTime", "endTime"]` 将范围值分别写入两个字段
- 月份范围通过 `date-range-picker` 的 `mode: "month"` + `valueType: "YYYY-MM"` 实现，同样返回数组
- 使用 `-` 忽略不需要的值，如 `["onlyStart", "-"]`；示例中该列未配置 `defaultValue`，避免占位字段被写入默认值
- `valueGetter` 与 `formatGetFormData` 接收的数组长度与 `fields` 一致
- 更多说明见 [数据与默认值](/guide/core/form/data)
