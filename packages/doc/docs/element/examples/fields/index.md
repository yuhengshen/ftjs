# 多字段拆分（fields）

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何通过 `fields` 将返回数组的日期范围控件（`daterange` / `monthrange`）拆分为多个表单字段，以及使用 `-` 忽略尾部的多余值。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `fields: ["startTime", "endTime"]` 将范围值分别写入两个字段
- `monthrange` 同样返回数组，可直接配合 `fields: ["monthStart", "monthEnd"]` 使用
- 使用 `-` 忽略不需要的值，如 `["onlyStart", "-"]`；示例中该列未配置 `defaultValue`，避免占位字段被写入默认值
- `valueGetter` 与 `formatGetFormData` 接收的数组长度与 `fields` 一致
- 更多说明见 [数据与默认值](/guide/core/form/data)
