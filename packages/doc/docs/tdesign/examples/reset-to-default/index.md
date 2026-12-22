# 重置表单到默认值

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何使用 `setAsDefault` 设置默认值，并通过 `resetToDefault` 恢复。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `setAsDefault()` 不传参数时，把当前表单值深拷贝为默认值
- `setAsDefault(data)` 以传入数据作为默认值
- 调用 `resetToDefault()` 或点击重置按钮会恢复到默认值（优先于列的 `defaultValue`）
- 更多说明见 [数据与默认值](/guide/core/form/data)
